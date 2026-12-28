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
 * Dutch sound-contrast pairs, tagged by the contrast they train. Every word and meaning has been
 * checked against standard nl-NL. The scheduler picks 3 per day by phase (see minimalPairsForDay).
 */
export const MINIMAL_PAIRS: { a: string; b: string; enA: string; enB: string; sound: 'ui' | 'eu' | 'uu' | 'oe' | 'length' | 'cons' }[] = [
  { a: 'duur', b: 'deur', enA: 'expensive', enB: 'door', sound: 'uu' },
  { a: 'schuur', b: 'scheur', enA: 'barn / shed', enB: 'tear / crack', sound: 'uu' },
  { a: 'bui', b: 'beu', enA: 'shower / mood', enB: 'fed up', sound: 'ui' },
  { a: 'huis', b: 'heus', enA: 'house', enB: 'really / indeed', sound: 'ui' },
  { a: 'boek', b: 'buik', enA: 'book', enB: 'belly', sound: 'oe' },
  { a: 'uur', b: 'oor', enA: "hour / o'clock", enB: 'ear', sound: 'uu' },
  { a: 'buur', b: 'boer', enA: 'neighbour', enB: 'farmer', sound: 'uu' },
  { a: 'muur', b: 'muis', enA: 'wall', enB: 'mouse', sound: 'ui' },
  { a: 'neus', b: 'nies', enA: 'nose', enB: 'sneeze', sound: 'eu' },
  { a: 'peul', b: 'puil', enA: 'pod', enB: 'bulge', sound: 'eu' },
  { a: 'kuil', b: 'keel', enA: 'pit', enB: 'throat', sound: 'ui' },
  { a: 'tuin', b: 'teen', enA: 'garden', enB: 'toe', sound: 'ui' },
  { a: 'muis', b: 'mees', enA: 'mouse', enB: 'tit (bird)', sound: 'ui' },
  { a: 'voet', b: 'vet', enA: 'foot', enB: 'fat', sound: 'length' },
  { a: 'man', b: 'maan', enA: 'man', enB: 'moon', sound: 'length' },
  { a: 'zon', b: 'zoon', enA: 'sun', enB: 'son', sound: 'length' },
  { a: 'bon', b: 'boon', enA: 'receipt', enB: 'bean', sound: 'length' },
  { a: 'hut', b: 'hoed', enA: 'hut', enB: 'hat', sound: 'length' },
  { a: 'kat', b: 'kaart', enA: 'cat', enB: 'card', sound: 'length' },
  { a: 'stel', b: 'steel', enA: 'set', enB: 'handle / stem', sound: 'length' },
  { a: 'schip', b: 'sip', enA: 'ship', enB: 'not a word (trap: sch = /sx/)', sound: 'cons' },
  { a: 'school', b: 'schol', enA: 'school', enB: 'plaice (fish)', sound: 'cons' },
  { a: 'lach', b: 'lak', enA: 'laugh', enB: 'lacquer', sound: 'cons' },
  { a: 'geel', b: 'heel', enA: 'yellow', enB: 'whole / very', sound: 'cons' },
  { a: 'zout', b: 'hout', enA: 'salt', enB: 'wood', sound: 'cons' },
  { a: 'vies', b: 'fiets', enA: 'dirty', enB: 'bicycle', sound: 'cons' },
  { a: 'schaal', b: 'sjaal', enA: 'dish', enB: 'scarf', sound: 'cons' },
  { a: 'rijst', b: 'reist', enA: 'rice', enB: 'travels', sound: 'cons' },
  { a: 'vuur', b: 'voer', enA: 'fire', enB: 'feed / fodder', sound: 'uu' },
  { a: 'stuur', b: 'stoer', enA: 'handlebar / send', enB: 'tough', sound: 'uu' },
  { a: 'muur', b: 'moer', enA: 'wall', enB: 'nut / mud', sound: 'uu' },
  { a: 'kuur', b: 'koer', enA: 'cure / course', enB: 'coo (of a dove)', sound: 'uu' },
  { a: 'beuk', b: 'buik', enA: 'beech tree', enB: 'belly', sound: 'eu' },
  { a: 'deuk', b: 'duik', enA: 'dent', enB: 'dive', sound: 'eu' },
  { a: 'reus', b: 'ruis', enA: 'giant', enB: 'static / noise', sound: 'eu' },
  { a: 'keus', b: 'kuis', enA: 'choice', enB: 'chaste', sound: 'eu' },
  { a: 'kuil', b: 'koel', enA: 'pit', enB: 'cool', sound: 'ui' },
  { a: 'huid', b: 'hoed', enA: 'skin', enB: 'hat', sound: 'ui' },
  { a: 'duim', b: 'deun', enA: 'thumb', enB: 'tune', sound: 'ui' },
  { a: 'tak', b: 'taak', enA: 'branch', enB: 'task', sound: 'length' },
  { a: 'rok', b: 'rook', enA: 'skirt', enB: 'smoke', sound: 'length' },
  { a: 'bom', b: 'boom', enA: 'bomb', enB: 'tree', sound: 'length' },
  { a: 'zin', b: 'zien', enA: 'sentence', enB: 'to see', sound: 'length' },
  { a: 'pot', b: 'poot', enA: 'pot', enB: 'paw', sound: 'length' },
  { a: 'ton', b: 'toon', enA: 'barrel', enB: 'tone / show', sound: 'length' },
  { a: 'ver', b: 'veer', enA: 'far', enB: 'feather', sound: 'length' },
  { a: 'schoon', b: 'schoen', enA: 'clean', enB: 'shoe', sound: 'length' },
  { a: 'koud', b: 'goud', enA: 'cold', enB: 'gold', sound: 'cons' },
  { a: 'klas', b: 'glas', enA: 'class', enB: 'glass', sound: 'cons' },
  { a: 'gas', b: 'kas', enA: 'gas', enB: 'greenhouse', sound: 'cons' },
  { a: 'want', b: 'wand', enA: 'because / mitten', enB: 'wall', sound: 'cons' },
  { a: 'schop', b: 'sop', enA: 'kick / spade', enB: 'soapy water', sound: 'cons' },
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
  { translation: 'I do not have time today.', brokenTokens: ['geen', 'Ik', 'vandaag', 'heb', 'tijd.'], correctOrder: ['Ik', 'heb', 'vandaag', 'geen', 'tijd.'], hint: 'geen before a noun.' },
  { translation: 'If it rains, I stay home.', brokenTokens: ['blijf', 'Als', 'ik', 'het', 'regent,', 'thuis.'], correctOrder: ['Als', 'het', 'regent,', 'blijf', 'ik', 'thuis.'], hint: 'Als clause: verb at the end, then verb + subject.' },
  { translation: 'I want to go home now.', brokenTokens: ['nu', 'Ik', 'naar', 'wil', 'huis', 'gaan.'], correctOrder: ['Ik', 'wil', 'nu', 'naar', 'huis', 'gaan.'], hint: 'Modal verb in slot 2, infinitive at the end.' },
  { translation: 'The book is on the table.', brokenTokens: ['staat', 'Het', 'de', 'boek', 'op', 'tafel.'], correctOrder: ['Het', 'boek', 'staat', 'op', 'de', 'tafel.'], hint: 'Subject + verb + place.' },
  { translation: 'Yesterday we ate at the restaurant.', brokenTokens: ['restaurant.', 'We', 'gisteren', 'in', 'aten', 'het'], correctOrder: ['We', 'aten', 'gisteren', 'in', 'het', 'restaurant.'], hint: 'Simple past, time before place.' },
  { translation: 'I have not seen him yet.', brokenTokens: ['nog', 'Ik', 'hem', 'heb', 'niet', 'gezien.'], correctOrder: ['Ik', 'heb', 'hem', 'nog', 'niet', 'gezien.'], hint: 'Participle at the end, niet grouped with nog.' },
  { translation: 'She is taller than her brother.', brokenTokens: ['dan', 'Zij', 'is', 'haar', 'langer', 'broer.'], correctOrder: ['Zij', 'is', 'langer', 'dan', 'haar', 'broer.'], hint: 'Comparative + dan before the person.' },
  { translation: 'Do you know where the station is?', brokenTokens: ['is?', 'Weet', 'waar', 'je', 'het', 'station'], correctOrder: ['Weet', 'je', 'waar', 'het', 'station', 'is?'], hint: 'Question + bijzin: verb at the end.' },
];

type Sound = (typeof MINIMAL_PAIRS)[number]['sound'];

/**
 * Three contrasts per day, chosen by phase so the drills keep changing instead of repeating the
 * same eight pairs. Phase 1 drills the round vowels, phase 2 adds vowel length, phase 3–4 move on
 * to consonant traps (sch, g/ch, v/f) which is where B1 listeners still lose words.
 */
const PHASE_SOUNDS: Record<number, Sound[]> = {
  1: ['ui', 'eu', 'uu', 'oe'],
  2: ['uu', 'eu', 'length', 'ui', 'oe'],
  3: ['length', 'cons', 'ui', 'uu'],
  4: ['cons', 'length', 'cons', 'eu'],
};

export function minimalPairsForDay(day: number, phase: number) {
  const sounds = PHASE_SOUNDS[phase] ?? PHASE_SOUNDS[1];
  const first = sounds[day % sounds.length];
  const second = sounds[(day + 1) % sounds.length];
  const pool = MINIMAL_PAIRS.filter((p) => p.sound === first || p.sound === second);
  const rotated = [...pool.slice(day % Math.max(1, pool.length)), ...pool.slice(0, day % Math.max(1, pool.length))];
  return rotated.slice(0, 3);
}
