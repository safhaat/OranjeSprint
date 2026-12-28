// Direct browser clients for Google AI Studio (Gemini) + Groq for writing feedback and the speaking partner.
// All Day 1-90 lessons are fixed and built inside the app; AI keys never change lesson content.
import { db } from '../db/dexie';
import { getDay } from '../curriculum/curriculum90';
import { buildOfflineLesson } from '../curriculum/fallbackLessons';
import type { ChatTurn, DayPlan, LessonAst, RoleplayReply, WritingGrade } from '../types';
import { loadSettings } from '../state/settings';
import { getGeminiKey, getGroqKey } from '../state/keys';
import { DEFAULT_GEMINI_MODEL, DEFAULT_GROQ_MODEL } from './defaults';
import { buildRoleplayPrompt, buildWritingPrompt, SYSTEM_ROLEPLAY, SYSTEM_WRITING } from './prompts';
import { localDiff, parseJsonLoose, validateRoleplay, validateWritingGrade } from './validator';

export type LessonSource = 'preloaded';

export interface LessonResult {
  lesson: LessonAst;
  source: LessonSource;
}

/** Thrown when the app has no AI key. The UI turns this into "add a key in Settings". */
export class MissingKeysError extends Error {
  constructor(message = 'Add a Gemini or Groq key in Settings to use writing feedback and the speaking partner.') {
    super(message);
    this.name = 'MissingKeysError';
  }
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
  if (status === 429) return `${name} quota or rate limit reached (HTTP 429). Try again in a minute, or add a second provider key in Settings so the app can switch over.`;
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

/** Keys are required by design: every AI surface throws instead of degrading silently. */
export function requireKeys(): { geminiKey: string; groqKey: string } {
  const k = keys();
  if (!k.geminiKey && !k.groqKey) throw new MissingKeysError();
  return { geminiKey: k.geminiKey, groqKey: k.groqKey };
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
  const k = requireKeys();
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
  throw new Error(errors.join(' | ') || 'The AI provider did not answer.');
}

// v6: every day is now the fixed, pre-written lesson. Old offline/AI cached lessons (v5 and older) are replaced.
export const FIXED_LESSON_PREFIX = 'v6:day:';
export const fixedLessonId = (day: number) => `${FIXED_LESSON_PREFIX}${day}`;

/** Load the fixed lesson for a day. AI keys never change lesson content. */
export async function generateLesson(day: number, opts: { force?: boolean } = {}): Promise<LessonResult> {
  const plan = getDay(day);
  const id = fixedLessonId(day);
  if (!opts.force) {
    const cached = await db.lessonsCache.get(id).catch(() => undefined);
    if (cached) return { lesson: cached.lesson, source: 'preloaded' };
  }
  const lesson = buildOfflineLesson(plan);
  await db.lessonsCache.put({ id, day, lesson, source: 'preloaded', createdAt: Date.now() }).catch(() => undefined);
  return { lesson, source: 'preloaded' };
}

export async function clearLessonCache(): Promise<number> {
  const count = await db.lessonsCache.count();
  await db.lessonsCache.clear();
  return count;
}

export async function gradeWriting(plan: DayPlan, prompt: string, text: string, _sample?: string): Promise<WritingGrade> {
  requireKeys();
  const { text: raw } = await callLlm(SYSTEM_WRITING, buildWritingPrompt(prompt, text, plan));
  const parsed = parseJsonLoose(raw);
  const grade = validateWritingGrade(parsed);
  // Reject an unusable or contradictory AI grade instead of showing a wrong correction.
  if (!grade.corrected.trim()) throw new Error('The checker returned an empty correction. Try again.');
  const changed = grade.corrected.trim().toLowerCase() !== text.trim().toLowerCase();
  if (changed && !grade.errorTags.length) throw new Error('The checker corrected the text without naming an error. Try again.');
  if (!grade.diff.length && changed) grade.diff = localDiff(text, grade.corrected);
  return grade;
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
  requireKeys();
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
