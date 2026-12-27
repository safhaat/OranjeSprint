import type {
  ConceptCheck,
  ConceptScreen,
  LessonAst,
  ListeningBlock,
  SpeakingBlock,
  Token,
  VisualWidget,
} from '../types';

export type ListeningKit = Omit<ListeningBlock, 'minimalPairs'>;

/** Authored lessons omit the boss; withBoss() attaches the phase-1 boss at the bottom. */
export type LessonDraft = Omit<LessonAst, 'speaking'> & { speaking: Omit<SpeakingBlock, 'boss'> };

export interface Kit {
  concepts: ConceptScreen[];
  reading: import('../types').ReadingBlock;
  listening: ListeningKit;
  writing: import('../types').WritingBlock;
  speaking: Omit<SpeakingBlock, 'boss'>;
}

export const c = (
  badge: string,
  headline: string,
  ruleMicroText: string,
  visualWidget: VisualWidget,
  extra: Partial<ConceptScreen> = {},
): ConceptScreen => ({
  screenType: 'visual_concept_card',
  badge,
  headline,
  ruleMicroText,
  visualWidget,
  ...extra,
});

export const chk = (question: string, options: string[], answerIndex: number, explanation?: string): ConceptCheck => ({
  question,
  options,
  answerIndex,
  explanation,
});

export const tok = (id: string | number, text: string, extra: Partial<Token> = {}): Token => ({
  id: String(id),
  text,
  ...extra,
});

/**
 * Dutch sound-contrast pairs. Each pair checks one vowel contrast; some are exact minimal pairs
 * (duur/deur, bui/beu, huis/heus, boek/buik, uur/oor, buur/boer), others contrast the same ending (muur/muis).
 * Every word and meaning has been checked against standard nl-NL.
 */
export const MINIMAL_PAIRS = [
  { a: 'duur', b: 'deur', enA: 'expensive', enB: 'door' },
  { a: 'schuur', b: 'scheur', enA: 'barn / shed', enB: 'tear / crack' },
  { a: 'bui', b: 'beu', enA: 'shower / mood', enB: 'fed up' },
  { a: 'huis', b: 'heus', enA: 'house', enB: 'really / indeed' },
  { a: 'boek', b: 'buik', enA: 'book', enB: 'belly' },
  { a: 'uur', b: 'oor', enA: "hour / o'clock", enB: 'ear' },
  { a: 'buur', b: 'boer', enA: 'neighbour', enB: 'farmer' },
  { a: 'muur', b: 'muis', enA: 'wall', enB: 'mouse' },
];

export const SYNTAX_SURGERY_POOL: { translation: string; brokenTokens: string[]; correctOrder: string[]; hint: string }[] = [
  { translation: 'I drink coffee today.', brokenTokens: ['koffie.', 'Ik', 'vandaag', 'drink'], correctOrder: ['Ik', 'drink', 'vandaag', 'koffie.'], hint: 'Verb in position 2.' },
  { translation: 'Tomorrow I go to Utrecht by train.', brokenTokens: ['ik', 'Morgen', 'naar', 'ga', 'met', 'de', 'trein', 'Utrecht'], correctOrder: ['Morgen', 'ga', 'ik', 'met', 'de', 'trein', 'naar', 'Utrecht.'], hint: 'Time first? Then verb + subject.' },
  { translation: 'I have bought a book.', brokenTokens: ['gekocht.', 'Ik', 'een', 'heb', 'boek', 'gisteren'], correctOrder: ['Ik', 'heb', 'gisteren', 'een', 'boek', 'gekocht.'], hint: 'Past participle at the end.' },
  { translation: 'I stay home because I am sick.', brokenTokens: ['ziek', 'Ik', 'omdat', 'blijf', 'ben.', 'ik', 'thuis,'], correctOrder: ['Ik', 'blijf', 'thuis,', 'omdat', 'ik', 'ziek', 'ben.'], hint: 'Omdat sends the verb to the end.' },
  { translation: 'I call my mother today.', brokenTokens: ['op.', 'Ik', 'mijn', 'bel', 'moeder', 'vandaag'], correctOrder: ['Ik', 'bel', 'mijn', 'moeder', 'vandaag', 'op.'], hint: 'The prefix goes to the end.' },
  { translation: 'Would you help me?', brokenTokens: ['mij', 'Zou', 'kunnen', 'u', 'helpen?'], correctOrder: ['Zou', 'u', 'mij', 'kunnen', 'helpen?'], hint: 'Zou + subject + rest + infinitive.' },
  { translation: 'We went to Amsterdam yesterday.', brokenTokens: ['Amsterdam', 'We', 'naar', 'zijn', 'gegaan.', 'gisteren'], correctOrder: ['We', 'zijn', 'gisteren', 'naar', 'Amsterdam', 'gegaan.'], hint: 'Time before place.' },
  { translation: 'She works every day in the cafe.', brokenTokens: ['dag', 'Zij', 'in', 'werkt', 'elke', 'het', 'café.'], correctOrder: ['Zij', 'werkt', 'elke', 'dag', 'in', 'het', 'café.'], hint: 'Time before place.' },
];
