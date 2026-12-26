import type {
  ConceptCheck,
  ConceptScreen,
  ListeningBlock,
  SpeakingBlock,
  Token,
  VisualWidget,
} from '../types';

export type ListeningKit = Omit<ListeningBlock, 'minimalPairs'>;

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

export const MINIMAL_PAIRS = [
  { a: 'muur', b: 'moer', enA: 'wall', enB: 'mud' },
  { a: 'uur', b: 'oor', enA: 'hour', enB: 'ear' },
  { a: 'buur', b: 'boer', enA: 'neighbour', enB: 'farmer' },
  { a: 'vuur', b: 'voor', enA: 'fire', enB: 'for / before' },
  { a: 'deur', b: 'duur', enA: 'door', enB: 'expensive' },
  { a: 'reus', b: 'ruis', enA: 'giant', enB: 'hiss' },
  { a: 'muur', b: 'muis', enA: 'wall', enB: 'mouse' },
  { a: 'huis', b: 'muis', enA: 'house', enB: 'mouse' },
];

export const SYNTAX_SURGERY_POOL: { translation: string; brokenTokens: string[]; correctOrder: string[]; hint: string }[] = [
  { translation: 'I drink coffee today.', brokenTokens: ['koffie.', 'Ik', 'vandaag', 'drink'], correctOrder: ['Ik', 'drink', 'vandaag', 'koffie.'], hint: 'Werkwoord op plek 2.' },
  { translation: 'Tomorrow I go to Utrecht by train.', brokenTokens: ['ik', 'Morgen', 'naar', 'ga', 'met', 'de', 'trein', 'Utrecht'], correctOrder: ['Morgen', 'ga', 'ik', 'met', 'de', 'trein', 'naar', 'Utrecht.'], hint: 'Tijd eerst? Dan werkwoord + onderwerp.' },
  { translation: 'I have bought a book.', brokenTokens: ['gekocht.', 'Ik', 'een', 'heb', 'boek', 'gisteren'], correctOrder: ['Ik', 'heb', 'gisteren', 'een', 'boek', 'gekocht.'], hint: 'Voltooid deelwoord achteraan.' },
  { translation: 'I stay home because I am sick.', brokenTokens: ['ziek', 'Ik', 'omdat', 'blijf', 'ben.', 'ik', 'thuis,'], correctOrder: ['Ik', 'blijf', 'thuis,', 'omdat', 'ik', 'ziek', 'ben.'], hint: 'Omdat stuurt het werkwoord naar het einde.' },
  { translation: 'I call my mother today.', brokenTokens: ['op.', 'Ik', 'mijn', 'bel', 'moeder', 'vandaag'], correctOrder: ['Ik', 'bel', 'mijn', 'moeder', 'vandaag', 'op.'], hint: 'Het voorzetsel gaat naar het einde.' },
  { translation: 'Would you help me?', brokenTokens: ['mij', 'Zou', 'kunnen', 'u', 'helpen?'], correctOrder: ['Zou', 'u', 'mij', 'kunnen', 'helpen?'], hint: 'Zou + onderwerp + rest + infinitief.' },
  { translation: 'We went to Amsterdam yesterday.', brokenTokens: ['Amsterdam', 'We', 'naar', 'zijn', 'gegaan.', 'gisteren'], correctOrder: ['We', 'zijn', 'gisteren', 'naar', 'Amsterdam', 'gegaan.'], hint: 'Tijd vóór plaats.' },
  { translation: 'She works every day in the cafe.', brokenTokens: ['dag', 'Zij', 'in', 'werkt', 'elke', 'het', 'café.'], correctOrder: ['Zij', 'werkt', 'elke', 'dag', 'in', 'het', 'café.'], hint: 'Tijd vóór plaats.' },
];
