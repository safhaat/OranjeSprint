// Direct browser clients for Google AI Studio (Gemini) + Groq, with IndexedDB lesson cache and offline fallbacks.
import { db } from '../db/dexie';
import { getDay } from '../curriculum/curriculum90';
import { buildOfflineLesson } from '../curriculum/fallbackLessons';
import { lemmasForDay } from '../engines/fsrsEngine';
import type { ChatTurn, DayPlan, LessonAst, RoleplayReply, WritingGrade } from '../types';
import { loadSettings } from '../state/settings';
import { getGeminiKey, getGroqKey } from '../state/keys';
import { DEFAULT_GEMINI_MODEL, DEFAULT_GROQ_MODEL } from './defaults';
import { offlineRoleplayReply, offlineWritingGrade } from './offline';
import {
  buildLessonPrompt,
  buildRoleplayPrompt,
  buildWritingPrompt,
  SYSTEM_LESSON,
  SYSTEM_ROLEPLAY,
  SYSTEM_WRITING,
} from './prompts';
import { localDiff, parseJsonLoose, validateLesson, validateRoleplay, validateWritingGrade } from './validator';

export type LessonSource = 'preloaded' | 'gemini' | 'groq' | 'offline';

export interface LessonResult {
  lesson: LessonAst;
  source: LessonSource;
  warning?: string;
}

function keys() {
  const s = loadSettings();
  return {
    geminiKey: getGeminiKey(),
    groqKey: getGroqKey(),
    geminiModel: s.geminiModel.trim() || DEFAULT_GEMINI_MODEL,
    groqModel: s.groqModel.trim() || DEFAULT_GROQ_MODEL,
  };
}

/** Turn a provider HTTP status into an action the learner can take. The key value is never included. */
export function describeProviderError(provider: 'gemini' | 'groq', status: number): string {
  const name = provider === 'gemini' ? 'Gemini' : 'Groq';
  if (status === 400 || status === 401 || status === 403) return `${name} rejected this key (HTTP ${status}). Check that the key is complete and active in Settings.`;
  if (status === 404) return `${name} does not offer this model for your key (HTTP 404). Check the model name in Settings.`;
  if (status === 429) return `${name} quota or rate limit reached (HTTP 429). Try again later, check your plan in the provider console, or keep using the offline activities.`;
  if (status >= 500) return `${name} is having a service problem (HTTP ${status}). Try again in a moment.`;
  return `${name} request failed (HTTP ${status}).`;
}

export function hasGeminiKey(): boolean {
  return Boolean(keys().geminiKey);
}
export function hasGroqKey(): boolean {
  return Boolean(keys().groqKey);
}
export function hasAnyKey(): boolean {
  return hasGeminiKey() || hasGroqKey();
}

async function withTimeout<T>(run: (signal: AbortSignal) => Promise<T>, ms = 60000): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await run(controller.signal);
  } finally {
    clearTimeout(timer);
  }
}

async function callGemini(system: string, user: string, json: boolean, signal: AbortSignal): Promise<string> {
  const { geminiKey, geminiModel } = keys();
  if (!geminiKey) throw new Error('No Gemini key.');
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(geminiModel)}:generateContent`;
  const res = await fetch(url, {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': geminiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: {
        temperature: 0.8,
        topP: 0.95,
        maxOutputTokens: 8192,
        ...(json ? { responseMimeType: 'application/json' } : {}),
      },
    }),
  });
  if (!res.ok) {
    await res.text().catch(() => '');
    throw new Error(describeProviderError('gemini', res.status));
  }
  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
    promptFeedback?: { blockReason?: string };
  };
  const text = (data.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join('');
  if (!text.trim()) {
    throw new Error(`Gemini returned no text${data.promptFeedback?.blockReason ? ` (${data.promptFeedback.blockReason})` : ''}.`);
  }
  return text;
}

async function callGroq(system: string, user: string, json: boolean, signal: AbortSignal): Promise<string> {
  const { groqKey, groqModel } = keys();
  if (!groqKey) throw new Error('No Groq key.');
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${groqKey}` },
    body: JSON.stringify({
      model: groqModel,
      temperature: 0.8,
      max_tokens: 6000,
      ...(json ? { response_format: { type: 'json_object' } } : {}),
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    }),
  });
  if (!res.ok) {
    await res.text().catch(() => '');
    throw new Error(describeProviderError('groq', res.status));
  }
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const text = data.choices?.[0]?.message?.content ?? '';
  if (!text.trim()) throw new Error('Groq returned no text.');
  return text;
}

/** Try Gemini first, then Groq. Returns the raw text and the provider used. */
export async function callLlm(system: string, user: string, json = true): Promise<{ text: string; provider: 'gemini' | 'groq' }> {
  const k = keys();
  const errors: string[] = [];
  if (k.geminiKey) {
    try {
      const text = await withTimeout((signal) => callGemini(system, user, json, signal));
      return { text, provider: 'gemini' };
    } catch (e) {
      errors.push(e instanceof Error ? e.message : String(e));
    }
  }
  if (k.groqKey) {
    try {
      const text = await withTimeout((signal) => callGroq(system, user, json, signal));
      return { text, provider: 'groq' };
    } catch (e) {
      errors.push(e instanceof Error ? e.message : String(e));
    }
  }
  throw new Error(errors.length ? errors.join(' | ') : 'No AI key set. Add one in Settings, or continue with the offline activities.');
}

// v5: lessons cached before the Days 1-5 curriculum refresh are rebuilt. FSRS progress is not touched.
const cacheId = (day: number) => `v5:day:${day}`;

/** Load a lesson: cache -> AI (if keys) -> authored/offline fallback. Always resolves. */
export async function generateLesson(day: number, opts: { force?: boolean } = {}): Promise<LessonResult> {
  const plan = getDay(day);
  const id = cacheId(day);
  let cached = await db.lessonsCache.get(id).catch(() => undefined);
  const hasKeys = hasAnyKey();

  if (cached && !opts.force) {
    const isOffline = cached.source === 'offline';
    if (!(isOffline && hasKeys) || plan.day <= 5) {
      return { lesson: cached.lesson, source: cached.source as LessonSource };
    }
  }

  // Days 1-5 are always the pre-written lessons, also when the learner taps "regenerate".
  if (plan.day <= 5) {
    const offline = buildOfflineLesson(plan);
    await db.lessonsCache.put({ id, day, lesson: offline, source: 'preloaded', createdAt: Date.now() }).catch(() => undefined);
    return { lesson: offline, source: 'preloaded' };
  }

  if (hasKeys) {
    try {
      const { text, provider } = await callLlm(SYSTEM_LESSON, buildLessonPrompt(plan, lemmasForDay(day)));
      const parsed = parseJsonLoose(text);
      const lesson = validateLesson(parsed);
      lesson.day = day;
      lesson.title = plan.title;
      await db.lessonsCache.put({ id, day, lesson, source: provider, createdAt: Date.now() });
      return { lesson, source: provider };
    } catch (e) {
      const offline = buildOfflineLesson(plan);
      await db.lessonsCache.put({ id, day, lesson: offline, source: 'offline', createdAt: Date.now() }).catch(() => undefined);
      return {
        lesson: offline,
        source: 'offline',
        warning: `AI lesson failed (${e instanceof Error ? e.message : 'unknown error'}). The offline lesson is used.`,
      };
    }
  }

  const offline = buildOfflineLesson(plan);
  await db.lessonsCache.put({ id, day, lesson: offline, source: 'offline', createdAt: Date.now() }).catch(() => undefined);
  return { lesson: offline, source: 'offline' };
}

export async function regenerateLesson(day: number): Promise<LessonResult> {
  await db.lessonsCache.delete(cacheId(day)).catch(() => undefined);
  return generateLesson(day, { force: true });
}

export async function clearLessonCache(): Promise<number> {
  const count = await db.lessonsCache.count();
  await db.lessonsCache.clear();
  return count;
}

export async function gradeWriting(plan: DayPlan, prompt: string, text: string, sample?: string): Promise<WritingGrade> {
  if (hasAnyKey()) {
    try {
      const { text: raw } = await callLlm(SYSTEM_WRITING, buildWritingPrompt(prompt, text, plan));
      const parsed = parseJsonLoose(raw);
      const grade = validateWritingGrade(parsed);
      // Reject an unusable or contradictory AI grade and use the offline checker instead.
      if (!grade.corrected.trim()) throw new Error('Empty correction');
      const changed = grade.corrected.trim().toLowerCase() !== text.trim().toLowerCase();
      if (changed && !grade.errorTags.length) throw new Error('Correction without an error tag');
      if (!grade.diff.length && changed) grade.diff = localDiff(text, grade.corrected);
      return grade;
    } catch {
      // fall through to offline
    }
  }
  return offlineWritingGrade(prompt, text, sample);
}

export interface RoleplayArgs {
  plan: DayPlan;
  persona: string;
  personaEn: string;
  setting: string;
  mission: { label: string; keywords: string[] }[];
  missionDone: boolean[];
  history: ChatTurn[];
  fallbackTurns: { nl: string; en: string }[];
}

export async function roleplayReply(args: RoleplayArgs): Promise<RoleplayReply> {
  if (hasAnyKey()) {
    try {
      const { text } = await callLlm(
        SYSTEM_ROLEPLAY,
        buildRoleplayPrompt({
          persona: args.persona,
          personaEn: args.personaEn,
          setting: args.setting,
          mission: args.mission,
          missionDone: args.missionDone,
          plan: args.plan,
          history: args.history,
        }),
      );
      return validateRoleplay(parseJsonLoose(text));
    } catch {
      // fall through
    }
  }
  return offlineRoleplayReply({
    persona: args.persona,
    turns: args.fallbackTurns,
    missions: args.mission,
    missionDone: args.missionDone,
    history: args.history,
  });
}

export async function testProvider(provider: 'gemini' | 'groq'): Promise<{ ok: boolean; message: string }> {
  const k = keys();
  try {
    if (provider === 'gemini') {
      if (!k.geminiKey) return { ok: false, message: 'Enter a Gemini key first.' };
      const text = await withTimeout((signal) => callGemini('Reply with only the word OK.', 'Say OK.', false, signal), 20000);
      return { ok: true, message: `Gemini works: ${text.trim().slice(0, 40)}` };
    }
    if (!k.groqKey) return { ok: false, message: 'Enter a Groq key first.' };
    const text = await withTimeout((signal) => callGroq('Reply with only the word OK.', 'Say OK.', false, signal), 20000);
    return { ok: true, message: `Groq works: ${text.trim().slice(0, 40)}` };
  } catch (e) {
    const msg = e instanceof Error ? (e.name === 'AbortError' ? 'The provider did not answer in time. Check your connection and try again.' : e.message) : 'Unknown error.';
    return { ok: false, message: msg };
  }
}
