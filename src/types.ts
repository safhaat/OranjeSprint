// Shared domain types for OranjeSprint

export type Article = 'de' | 'het';
export type TokenColor = 'blue' | 'orange' | 'emerald' | 'purple' | 'rose' | 'teal' | 'sky' | 'plain';
export type Phoneme = 'ui' | 'eu' | 'uu' | 'oe';
export type CEFR = 'A0' | 'A1' | 'A2' | 'B1' | 'B1+';
export type PhaseId = 1 | 2 | 3 | 4;

export type Pos =
  | 'noun'
  | 'verb'
  | 'adj'
  | 'adv'
  | 'prep'
  | 'pron'
  | 'conj'
  | 'phrase'
  | 'num'
  | 'particle'
  | 'modal';

export interface Lemma {
  id: string;
  nl: string;
  en: string;
  /** Egyptian Arabic gloss (ar-EG), in Arabic script. Shown under the Dutch word. */
  ar: string;
  /** English phonetic hint for high-friction sounds (ui/eu/uu/oe/g/ch/ij/sch). */
  pron?: string;
  /** Egypt-specific memory hook for words that keep slipping (false friends, de/het traps). */
  hook?: string;
  article?: Article | null;
  pos: Pos;
  isCognate: boolean;
  day: number;
  plural?: string;
  past?: string;
  pastParticiple?: string;
  tags?: string[];
  example?: string;
}

export interface DayPlan {
  day: number;
  phase: PhaseId;
  phaseTitle: string;
  cefr: CEFR;
  title: string;
  subtitle: string;
  grammarTags: string[];
  /** Offline lesson content kit */
  kit: string;
  arHint: string;
  enHint: string;
  isMilestone: boolean;
  isExam: boolean;
  focus: string[];
}

export interface DayRow {
  day: number;
  completed: boolean;
  stage: number;
  xp: number;
  bestScore?: number;
  completedAt?: number;
  rescueDone?: boolean;
}

// ---------- AST / Lesson types ----------

export interface Token {
  id: string;
  text: string;
  color?: TokenColor;
  role?: string;
  hint?: string;
  en?: string;
  ar?: string;
  pron?: string;
  article?: Article | null;
  locked?: boolean;
  slot?: number;
}

export interface ArcSpec {
  from: number;
  to: number;
  label?: string;
}

export interface SwapWidget {
  type: 'animated_swap_sentence';
  baseTokens: Token[];
  invertedOrder: string[];
  invertedLabel?: string;
  baseLabel?: string;
  audioBaseKey?: string;
  audioInvertedKey?: string;
}

export interface ContrastWidget {
  type: 'contrast_card';
  leftLabel?: string;
  rightLabel?: string;
  rows: { wrong: string; right: string; note?: string }[];
}

export interface FormulaWidget {
  type: 'formula_pills';
  pills: { label: string; color: TokenColor }[];
  example: string;
  exampleEn?: string;
  note?: string;
}

export interface MouthWidget {
  type: 'mouth_shape';
  sound: Phoneme;
  example: string;
  tipAr?: string;
  tipEn?: string;
}

export interface MinimalPairsWidget {
  type: 'minimal_pairs';
  pairs: { a: string; b: string; enA: string; enB: string }[];
}

export interface TokenSentenceWidget {
  type: 'token_sentence';
  tokens: Token[];
  arcs?: ArcSpec[];
  translation?: string;
}

export type VisualWidget =
  | SwapWidget
  | ContrastWidget
  | FormulaWidget
  | MouthWidget
  | MinimalPairsWidget
  | TokenSentenceWidget;

export interface ConceptCheck {
  question: string;
  options: string[];
  answerIndex: number;
  explanation?: string;
}

export interface ConceptScreen {
  screenType: 'visual_concept_card';
  badge: string;
  headline: string;
  ruleMicroText: string;
  ruleEnHint?: string;
  ruleArHint?: string;
  visualWidget: VisualWidget;
  check?: ConceptCheck;
}

export interface ReadingVocab {
  nl: string;
  en: string;
  ar?: string;
  pron?: string;
  article?: Article | null;
}

export interface ReadingBlock {
  title: string;
  text: string;
  vocab: ReadingVocab[];
  gistQuestion: { question: string; answer: string };
  checks: { before: string; after: string; options: string[]; answer: string; translation?: string }[];
}

export interface ListeningLine {
  speaker: 'A' | 'B';
  text: string;
  translation?: string;
}

export interface ListeningBlock {
  title: string;
  script: ListeningLine[];
  gistQuestion: {
    question: string;
    options: string[];
    answerIndex: number;
    translation?: string;
  };
  dictation: { audioText: string; hint: string; translation?: string };
  minimalPairs: { a: string; b: string; enA: string; enB: string }[];
}

export interface WritingBlock {
  surgery: {
    translation: string;
    brokenTokens: string[];
    correctOrder: string[];
    hint: string;
  };
  translations: {
    promptEn: string;
    promptAr: string;
    answer: string;
    alt?: string[];
  }[];
  freeWrite: {
    promptEn: string;
    promptAr: string;
    minSentences: number;
    sample: string;
  };
}

export interface SpeakingBlock {
  shadowing: { text: string; translation: string; focus?: string }[];
  recall: { scenarioEn: string; scenarioAr: string; cueNl: string; sampleAnswer: string; keywords?: string[] }[];
  boss: {
    persona: string;
    personaEn: string;
    setting: string;
    mission: { label: string; keywords: string[] }[];
    opening: { nl: string; en: string };
    turns: { nl: string; en: string }[];
  };
}

export interface LessonAst {
  day: number;
  title: string;
  grammarTags: string[];
  concepts: ConceptScreen[];
  reading: ReadingBlock;
  listening: ListeningBlock;
  writing: WritingBlock;
  speaking: SpeakingBlock;
}

// ---------- DB row types ----------

export type FSRSKind = 'word' | 'phrase' | 'error';

export interface FSRSCardRow {
  id: string;
  lemmaId?: string;
  kind: FSRSKind;
  front: string;
  article?: Article | null;
  back: string;
  ar?: string;
  pron?: string;
  example?: string;
  errorTag?: string;
  audioKey?: string;
  due: number;
  stability: number;
  difficulty: number;
  elapsed_days: number;
  scheduled_days: number;
  reps: number;
  lapses: number;
  learning_steps: number;
  state: number;
  last_review?: number;
  introducedDay: number;
  createdAt: number;
  cognate?: boolean;
}

export interface LessonCacheRow {
  id: string;
  day: number;
  lesson: LessonAst;
  source: 'preloaded';
  createdAt: number;
}

export interface AudioRow {
  key: string;
  text: string;
  blob: Blob;
  mime: string;
  voice?: string;
  words?: { word: string; start: number; end: number }[];
  vtt?: string;
  createdAt: number;
}

export interface PhraseRow {
  id?: number;
  nl: string;
  en: string;
  source: string;
  note?: string;
  createdAt: number;
}

export interface ErrorRow {
  id?: number;
  tag: string;
  prompt: string;
  userAnswer: string;
  correction: string;
  createdAt: number;
  resolved: boolean;
  day?: number;
}

export type SttMode = 'groq' | 'browser' | 'none';

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface WritingGrade {
  corrected: string;
  diff: { type: 'same' | 'del' | 'ins'; text: string; tag?: string }[];
  feedback: string;
  errorTags: string[];
  translation?: string;
  /** True when the local rule-based grader produced this (not the AI). */
  offline?: boolean;
}

export interface RoleplayReply {
  reply: string;
  translation: string;
  tipAr?: string;
  tipEn?: string;
  /** AI evaluation of the learner's latest reply: one boolean per mission. */
  missionDone?: boolean[];
}
