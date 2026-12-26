// Direct browser clients for Google AI Studio (Gemini) + Groq, with IndexedDB lesson cache and offline fallbacks.
import { db } from '../db/dexie';
import { getDay } from '../curriculum/curriculum90';
import { buildOfflineLesson } from '../curriculum/fallbackLessons';
import { lemmasForDay } from '../engines/fsrsEngine';
import type { ChatTurn, DayPlan, LessonAst, RoleplayReply, WritingGrade } from '../types';
import { loadSettings } from '../state/settings';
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
    geminiKey: s.geminiKey.trim(),
    groqKey: s.groqKey.trim(),
    geminiModel: s.geminiModel.trim() || DEFAULT_GEMINI_MODEL,
    groqModel: s.groqModel.trim() || DEFAULT_GROQ_MODEL,
  };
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
  if (!geminiKey) throw new Error('Geen Gemini-sleutel.');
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
    const body = await res.text().catch(() => '');
    throw new Error(`Gemini ${res.status}: ${body.slice(0, 160)}`);
  }
  const data = (await res.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
    promptFeedback?: { blockReason?: string };
  };
  const text = (data.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join('');
  if (!text.trim()) {
    throw new Error(`Gemini gaf geen tekst${data.promptFeedback?.blockReason ? ` (${data.promptFeedback.blockReason})` : ''}.`);
  }
  return text;
}

async function callGroq(system: string, user: string, json: boolean, signal: AbortSignal): Promise<string> {
  const { groqKey, groqModel } = keys();
  if (!groqKey) throw new Error('Geen Groq-sleutel.');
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
    const body = await res.text().catch(() => '');
    throw new Error(`Groq ${res.status}: ${body.slice(0, 160)}`);
  }
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const text = data.choices?.[0]?.message?.content ?? '';
  if (!text.trim()) throw new Error('Groq gaf geen tekst.');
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
  throw new Error(errors.length ? errors.join(' | ') : 'Geen API-sleutel ingesteld.');
}

// v3: lessons cached before the hint rewrite are rebuilt (pronunciation-only hints).
const cacheId = (day: number) => `v3:day:${day}`;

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

  if (plan.day <= 5 && !opts.force) {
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
        warning: `AI-les mislukt (${e instanceof Error ? e.message : 'onbekende fout'}). De offline les wordt gebruikt.`,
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
      if (!grade.diff.length && grade.corrected.trim() !== text.trim()) {
        grade.diff = localDiff(text, grade.corrected);
      }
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
      if (!k.geminiKey) return { ok: false, message: 'Vul eerst een Gemini-sleutel in.' };
      const text = await withTimeout((signal) => callGemini('Antwoord alleen met het woord OK.', 'Zeg OK.', false, signal), 20000);
      return { ok: true, message: `Gemini werkt: ${text.trim().slice(0, 40)}` };
    }
    if (!k.groqKey) return { ok: false, message: 'Vul eerst een Groq-sleutel in.' };
    const text = await withTimeout((signal) => callGroq('Antwoord alleen met het woord OK.', 'Zeg OK.', false, signal), 20000);
    return { ok: true, message: `Groq werkt: ${text.trim().slice(0, 40)}` };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'Onbekende fout.' };
  }
}
