// ts-fsrs scheduling wrapper: blitz queue, 35/day new non-cognate cap, mistake re-queue support, error cards.
import { createEmptyCard, fsrs, generatorParameters, Rating, type Card, type Grade } from 'ts-fsrs';
import { db } from '../db/dexie';
import type { ErrorRow, FSRSCardRow, Lemma, LessonAst } from '../types';
import { LEMMAS } from '../curriculum/seedLemmas';
import { phraseTranslations } from '../curriculum/phraseSources';

const scheduler = fsrs(
  generatorParameters({
    request_retention: 0.9,
    maximum_interval: 365,
    enable_fuzz: true,
  }),
);

export const NEW_NONCOGNATE_CAP = 35;
export const NEW_COGNATE_CAP = 50;

/**
 * Adaptive new-word limit: when many reviews are due, add fewer new words so the
 * daily session stays near one hour. The base cap of 35 supports the 3,000-word goal.
 */
export function adaptiveNonCognateCap(dueReviews: number): number {
  if (dueReviews > 80) return 15;
  if (dueReviews > 50) return 25;
  if (dueReviews > 30) return 30;
  return NEW_NONCOGNATE_CAP;
}
/** Sentence cards kept in a Blitz queue when the lesson has translated sentences, even on days with many new words. */
export const PHRASE_RESERVE = 3;

export { Rating };
export type { Grade };

function startOfDay(ts: number): number {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function toFsrsCard(row: FSRSCardRow): Card {
  return {
    due: new Date(row.due),
    stability: row.stability,
    difficulty: row.difficulty,
    elapsed_days: row.elapsed_days,
    scheduled_days: row.scheduled_days,
    learning_steps: row.learning_steps,
    reps: row.reps,
    lapses: row.lapses,
    state: row.state,
    last_review: row.last_review ? new Date(row.last_review) : undefined,
  };
}

function emptyFields(now: Date) {
  const c = createEmptyCard(now);
  return {
    due: c.due.getTime(),
    stability: c.stability,
    difficulty: c.difficulty,
    elapsed_days: c.elapsed_days,
    scheduled_days: c.scheduled_days,
    learning_steps: c.learning_steps,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state as number,
  };
}

/** Grade a card with real FSRS v4.5/5 scheduling and persist the new state. */
export async function gradeCard(row: FSRSCardRow, grade: Grade, now = new Date()): Promise<FSRSCardRow> {
  const next = scheduler.next(toFsrsCard(row), now, grade);
  const c = next.card;
  const updated: FSRSCardRow = {
    ...row,
    due: c.due.getTime(),
    stability: c.stability,
    difficulty: c.difficulty,
    elapsed_days: c.elapsed_days,
    scheduled_days: c.scheduled_days,
    learning_steps: c.learning_steps,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state as number,
    last_review: now.getTime(),
  };
  await db.fsrsCards.put(updated);
  return updated;
}

export function lemmaCardId(lemmaId: string): string {
  return `lemma:${lemmaId}`;
}

export function lemmaToCardRow(lemma: Lemma, introducedDay: number, now = new Date()): FSRSCardRow {
  return {
    id: lemmaCardId(lemma.id),
    lemmaId: lemma.id,
    kind: 'word',
    front: lemma.nl,
    article: lemma.article ?? null,
    back: lemma.en,
    ar: lemma.ar,
    pron: lemma.pron,
    example: lemma.example,
    ...emptyFields(now),
    introducedDay,
    createdAt: now.getTime(),
    cognate: lemma.isCognate,
  };
}

/** Words introduced in a given curriculum day */
export function lemmasForDay(day: number): Lemma[] {
  return LEMMAS.filter((l) => l.day === day);
}

/** Lemmas available up to a curriculum day */
export function lemmasUpTo(day: number): Lemma[] {
  return LEMMAS.filter((l) => l.day <= day);
}

function phraseCandidates(lesson: LessonAst, day: number): FSRSCardRow[] {
  const now = new Date();
  return phraseTranslations(lesson).map((pair, idx) => ({
    id: `phrase:d${day}:${idx}`,
    kind: 'phrase',
    front: pair.front,
    back: pair.back,
    ...emptyFields(now),
    introducedDay: day,
    createdAt: now.getTime(),
    cognate: true,
  }));
}

/**
 * Build the FSRS Blitz queue for a day:
 * 1) due review cards 2) new lemma cards within the daily caps (35 non-cognate / 50 cognate)
 * 3) phrase cards derived from the lesson so every day is playable even without new lemmas.
 */
export async function buildBlitzQueue(day: number, limit: number, lesson?: LessonAst): Promise<FSRSCardRow[]> {
  const now = new Date();
  const nowTs = now.getTime();
  const dayStart = startOfDay(nowTs);
  const all = await db.fsrsCards.toArray();

  const due = all.filter((c) => c.due <= nowTs + 30_000).sort((a, b) => a.due - b.due);
  const dueReviews = due.filter((c) => c.reps > 0).length;
  const nonCognateCap = adaptiveNonCognateCap(dueReviews);
  const queue: FSRSCardRow[] = [];
  const seen = new Set<string>();
  for (const c of due) {
    if (queue.length >= limit) break;
    queue.push(c);
    seen.add(c.id);
  }

  const existingLemmaIds = new Set(all.map((c) => c.lemmaId).filter(Boolean));
  // New-card caps count everything introduced today, including phrase cards (they are cognate-like filler).
  const createdToday = all.filter((c) => c.createdAt >= dayStart && c.kind !== 'error');
  let nonCogToday = createdToday.filter((c) => c.kind === 'word' && !c.cognate).length;
  let cogToday = createdToday.filter((c) => (c.kind === 'word' && c.cognate) || c.kind === 'phrase').length;

  const candidates = lemmasUpTo(day)
    .filter((l) => !existingLemmaIds.has(l.id))
    .sort((a, b) => a.day - b.day);

  // Keep room for a few sentence cards so translated phrases always appear in Blitz.
  const existingIds = new Set(all.map((c) => c.id));
  const phrasePool =
    lesson && queue.length < limit && cogToday < NEW_COGNATE_CAP
      ? phraseCandidates(lesson, day).filter((p) => !existingIds.has(p.id))
      : [];
  const phraseReserve = Math.min(PHRASE_RESERVE, phrasePool.length, NEW_COGNATE_CAP - cogToday, limit - queue.length);
  const lemmaLimit = limit - phraseReserve;

  const fresh: FSRSCardRow[] = [];
  for (const lemma of candidates) {
    if (queue.length + fresh.length >= lemmaLimit) break;
    if (lemma.isCognate) {
      if (cogToday >= NEW_COGNATE_CAP) continue;
      cogToday++;
    } else {
      if (nonCogToday >= nonCognateCap) continue;
      nonCogToday++;
    }
    fresh.push(lemmaToCardRow(lemma, day, now));
  }
  if (fresh.length) {
    await db.fsrsCards.bulkPut(fresh);
    for (const f of fresh) {
      queue.push(f);
      seen.add(f.id);
    }
  }

  // Phrase cards fill the reserved slots and any remaining room, without going over the cognate cap.
  if (queue.length < limit && phrasePool.length) {
    const phraseRoom = Math.max(0, NEW_COGNATE_CAP - cogToday);
    const picked = phrasePool.slice(0, Math.min(limit - queue.length, phraseRoom));
    if (picked.length) {
      await db.fsrsCards.bulkPut(picked);
      for (const p of picked) {
        queue.push(p);
        seen.add(p.id);
      }
    }
  }

  return queue.slice(0, limit);
}

export async function countDue(now = new Date()): Promise<number> {
  const ts = now.getTime();
  const all = await db.fsrsCards.toArray();
  return all.filter((c) => c.due <= ts + 30_000 && c.reps > 0).length;
}

export async function countKnownWords(): Promise<number> {
  const all = await db.fsrsCards.toArray();
  return all.filter((c) => c.kind === 'word' && c.reps > 0).length;
}

export interface ErrorInput {
  tag: string;
  prompt: string;
  userAnswer: string;
  correction: string;
  day?: number;
}

/** Log a mistake and auto-queue an FSRS error card for tomorrow's drills. */
export async function logError(input: ErrorInput): Promise<ErrorRow> {
  const row: ErrorRow = {
    tag: input.tag || 'general',
    prompt: input.prompt,
    userAnswer: input.userAnswer,
    correction: input.correction,
    createdAt: Date.now(),
    resolved: false,
    day: input.day,
  };
  const id = await db.errorJournal.add(row);
  const now = new Date();
  const due = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const card: FSRSCardRow = {
    id: `error:${now.getTime()}:${Math.random().toString(36).slice(2, 7)}`,
    kind: 'error',
    front: input.prompt || input.userAnswer || input.tag,
    back: input.correction,
    errorTag: row.tag,
    ar: `Common mistake: ${row.tag}`,
    ...emptyFields(due),
    due: due.getTime(),
    introducedDay: input.day ?? 0,
    createdAt: now.getTime(),
    cognate: true,
  };
  await db.fsrsCards.put(card);
  return { ...row, id };
}

/** Statistics grouped by error tag, newest first list included. */
export async function errorBreakdown(): Promise<{ tags: { tag: string; count: number; open: number }[]; recent: ErrorRow[] }> {
  const all = await db.errorJournal.orderBy('createdAt').reverse().toArray();
  const map = new Map<string, { tag: string; count: number; open: number }>();
  for (const e of all) {
    const t = map.get(e.tag) ?? { tag: e.tag, count: 0, open: 0 };
    t.count++;
    if (!e.resolved) t.open++;
    map.set(e.tag, t);
  }
  return { tags: [...map.values()].sort((a, b) => b.count - a.count), recent: all.slice(0, 30) };
}

export function ratingFromLabel(label: 'again' | 'hard' | 'good' | 'easy'): Grade {
  switch (label) {
    case 'again':
      return Rating.Again;
    case 'hard':
      return Rating.Hard;
    case 'easy':
      return Rating.Easy;
    default:
      return Rating.Good;
  }
}
