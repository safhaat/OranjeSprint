// Evaluate the learner's CURRENT boss reply in context: task, grammar, vocabulary, relevance.
// Mission completion never comes from keyword matches in older turns.
import { offlineWritingGrade } from '../ai/offline';

export interface MissionLike {
  label: string;
  keywords: string[];
}

export interface TurnEvaluation {
  /** Per mission: done after this turn (includes missions that were already done). */
  missionDone: boolean[];
  /** True when the reply can complete a mission at all (a real sentence, no clear grammar error). */
  canComplete: boolean;
  grammarOk: boolean;
  /** English feedback notes for this reply (empty when there is nothing to improve). */
  notes: string[];
  tipEn?: string;
}

const TAG_LABEL: Record<string, string> = {
  zijn_hebben: 'zijn / hebben',
  v2_order: 'word order (verb in position 2)',
  bijzin: 'word order in an omdat-clause',
  de_het: 'de / het',
  adjectief: 'adjective form',
  modaal: 'modal verb',
  perfectum: 'perfect tense (zijn / hebben)',
  niet_geen: 'niet / geen',
  overig: 'grammar',
};

/** Lowercase, keep letters (incl. accents) and digits, collapse whitespace. Drops punctuation. */
export function normalizeNl(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[^a-zà-öø-ÿ0-9'\s]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function turnWords(raw: string): string[] {
  const n = normalizeNl(raw);
  return n ? n.split(' ') : [];
}

const SUBJECTS = ['ik', 'jij', 'je', 'u', 'hij', 'zij', 'ze', 'we', 'wij', 'jullie'];
// Identity phrases must appear as written: "Ben jij moe?" does not introduce anyone.
const EXACT_PHRASES = new Set(['ik ben', 'ik heet']);

/** Whole-word (or whole-phrase) match, so "ben" does not match "benen". */
function hasKeyword(normText: string, keyword: string): boolean {
  const nk = normalizeNl(keyword);
  if (!nk) return false;
  if (` ${normText} `.includes(` ${nk} `)) return true;
  if (!nk.includes(' ') || EXACT_PHRASES.has(nk)) return false;
  // A keyword with a subject pronoun also matches inverted or other-subject forms:
  // "ik woon" matches "Waar woon jij?" (the verb and its meaning words must all be there).
  const kw = nk.split(' ');
  const content = kw.filter((w) => !SUBJECTS.includes(w));
  if (!content.length) return false;
  const words = normText.split(' ');
  if (!content.every((w) => words.includes(w))) return false;
  const needsSubject = kw.some((w) => SUBJECTS.includes(w));
  return !needsSubject || words.some((w) => SUBJECTS.includes(w));
}

export function missionHitInTurn(mission: MissionLike, raw: string): boolean {
  const norm = normalizeNl(raw);
  return mission.keywords.some((k) => (k === '?' ? raw.includes('?') : hasKeyword(norm, k)));
}

/**
 * Evaluate one learner reply. Only `text` counts for new missions; `missionDone` carries old progress.
 * - Grammar: clear rule-based mistakes are detected with the offline writing checker.
 * - Task: a mission is complete only when its meaning keywords occur in THIS reply.
 * - Relevance/vocabulary: when nothing is completed, the tip tells the learner what to add.
 */
export function evaluateTurnText(opts: { mission: MissionLike[]; missionDone: boolean[]; text: string }): TurnEvaluation {
  const raw = opts.text.trim();
  const words = turnWords(raw);
  const grade = offlineWritingGrade('', raw);
  const grammarOk = normalizeNl(grade.corrected) === normalizeNl(raw);
  const isQuestion = raw.includes('?');
  const longEnough = words.length >= 2 || (isQuestion && words.length >= 1);
  const canComplete = grammarOk && longEnough;

  const missionDone = opts.mission.map((m, i) => {
    if (opts.missionDone[i]) return true;
    if (!canComplete) return false;
    return missionHitInTurn(m, raw);
  });

  let tipEn: string | undefined;
  if (!grammarOk) {
    const labels = [...new Set(grade.errorTags.map((t) => TAG_LABEL[t] ?? t))];
    tipEn = `Check ${labels.join(', ')}: "${grade.corrected.trim()}"`;
  } else if (!longEnough) {
    tipEn = 'Use a short full sentence (two words or more), or ask a complete question.';
  } else if (!missionDone.some((d, i) => d && !opts.missionDone[i])) {
    const open = opts.mission.find((_m, i) => !opts.missionDone[i]);
    if (open) tipEn = `The reply is clear, but it does not do the next mission yet: ${open.label}`;
  }

  return { missionDone, canComplete, grammarOk, notes: tipEn ? [tipEn] : [], tipEn };
}
