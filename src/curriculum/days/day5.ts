// Day 5 — present-tense -t rule: stems ending in d/t, spelling vs final devoicing, statements vs questions.
import type { LessonDraft } from '../kitTypes';
import { c, chk, tok, MINIMAL_PAIRS } from '../kitTypes';

const day5Pairs = [MINIMAL_PAIRS[0], MINIMAL_PAIRS[4], MINIMAL_PAIRS[3]];

export const DAY_5_LESSON: LessonDraft = {
  day: 5,
  title: 'De -t-regel: spelling en klank',
  grammarTags: ['present', 'dt', 'stam', 'inversie'],
  concepts: [
    c(
      'THE -T RULE',
      'Stem + t for jij, hij, zij, u',
      'Find the stem (infinitive minus -en): werken → werk. Add -t for jij, hij, zij, het and u: jij werkt, hij werkt, u werkt. No -t for ik and wij/jullie: ik werk, wij werken.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'ik: werk', color: 'blue' },
          { label: 'jij/hij/u: werkt', color: 'emerald' },
          { label: 'wij/jullie: werken', color: 'purple' },
        ],
        example: 'Ik werk. Jij werkt. Hij werkt. Wij werken. U werkt.',
        exampleEn: 'I work. You work. He works. We work. You (formal) work.',
      },
      { check: chk('Which sentence is correct?', ['Hij werkt vandaag.', 'Hij werk vandaag.'], 0, 'Hij takes stem + t: hij werkt. "Hij werk" misses the -t.') },
    ),
    c(
      'STEMS ON D / T',
      'Vindt, werkt, wacht',
      'Stem ends in d? Write d + t: vinden → vind → hij vindt. Stem ends in t? No extra t: wachten → wacht → hij wacht. At the end of a word a written d sounds like /t/: hond sounds like "hont", but the spelling keeps d.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Hij wachtt.', right: 'Hij wacht. (the stem already ends in t)' },
          { wrong: 'Jij vind.', right: 'Jij vindt. (stem vind + t)' },
          { wrong: 'hond is written "hont"', right: 'hond is written with d, but sounds like "hont"; in honden you hear d' },
        ],
      },
      { check: chk('What is correct?', ['Hij wacht hier.', 'Hij wachtt hier.'], 0, 'The stem of wachten is wacht and already ends in t, so it takes no extra t.') },
    ),
    c(
      'SPELLING VS SOUND',
      'D or t at the end?',
      'Final devoicing: a written d at the end of a syllable sounds like /t/: hond, brood, goed. You hear the d again with -en or -je: hond → honden, brood → broodje. Look at the stem, not only at the sound.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'hij vind (it sounds like "vint")', right: 'hij vindt (stem vind + t); the final dt sounds like /t/' },
          { wrong: 'zij werk', right: 'zij werkt (stem werk + t)' },
          { wrong: 'hij antwoord', right: 'hij antwoordt (stem antwoord + t)' },
        ],
      },
      {
        check: chk(
          'Why does "hij vindt" have "dt"?',
          ['Because the stem vind ends in d and hij takes +t.', 'Because it sounds like "vint".', 'Because all verbs end in dt.'],
          0,
          'Spelling: stem vind + t = vindt. Sound: the final dt is pronounced /t/. Not all verbs take dt: hij werkt, hij wacht.',
        ),
      },
    ),
    c(
      'STATEMENT VS QUESTION',
      'Jij werkt vandaag. → Werk jij vandaag?',
      'Statement: Jij werkt vandaag. Question with jij/je right after the verb: Werk jij vandaag? (drop the -t). Question with u: Werkt u vandaag? (keep -t). Hij/zij never lose -t: Werkt hij vandaag?',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Werkt jij vandaag?', right: 'Werk jij vandaag? (no -t with jij)' },
          { wrong: 'Werk u vandaag?', right: 'Werkt u vandaag? (u keeps -t)' },
          { wrong: 'Werk hij vandaag?', right: 'Werkt hij vandaag? (hij keeps -t)' },
        ],
      },
      { check: chk('Which question is correct?', ['Werk je vandaag?', 'Werkt je vandaag?'], 0, 'Je behaves like jij when it follows the verb: werk je, without -t. "Werkt je" is wrong.') },
    ),
    c(
      'REASON ABOUT SPELLING',
      'Look at the stem first',
      'vinden → vind (d) → hij vindt. werken → werk (k) → hij werkt. wachten → wacht (t) → hij wacht. schrijven → schrijf → hij schrijft. The sound at the end can be /t/ while the spelling shows d or dt.',
      {
        type: 'token_sentence',
        tokens: [
          tok(1, 'Mijn'),
          tok(2, 'zus', { color: 'blue', role: 'subject' }),
          tok(3, 'werkt', { color: 'emerald', role: 'verb' }),
          tok(4, 'vandaag', { color: 'sky' }),
          tok(5, 'thuis.', {}),
        ],
        translation: 'My sister works from home today.',
      },
      { check: chk('Which form belongs with "hij"?', ['werk', 'werkt', 'werken'], 1, 'Hij takes stem + t: werkt. Werk goes with ik; werken goes with wij and jullie.') },
    ),
  ],
  reading: {
    title: 'Een drukke dag',
    text: 'Mijn zus werkt in een ziekenhuis. Zij begint elke dag om zeven uur en zij wacht nooit lang op de bus. Vandaag vindt zij een brief op tafel. Er staat: jij werkt te hard, neem vrijdag vrij. Mijn zus lacht en belt haar baas. Zij vraagt of dat echt mag.',
    vocab: [
      { nl: 'ziekenhuis', en: 'hospital', ar: 'Sounds like ZEE-kun-hoice', article: 'het' },
      { nl: 'begint', en: 'starts / begins', ar: 'Sounds like buh-GHINT (g = throat sound)', article: null },
      { nl: 'wacht', en: 'waits', ar: 'Sounds like VAKHT (ch = /x/)', article: null },
      { nl: 'brief', en: 'letter', ar: 'Sounds like BREEF', article: 'de' },
      { nl: 'tafel', en: 'table', ar: 'Sounds like TAH-ful', article: 'de' },
      { nl: 'vrij', en: 'free / off', ar: 'Sounds like FRAY', article: null },
      { nl: 'baas', en: 'boss', ar: 'Sounds like BAHS', article: 'de' },
      { nl: 'vraagt', en: 'asks', ar: 'Sounds like VRAHKHT', article: null },
    ],
    gistQuestion: { question: 'Wat staat er in de brief?', answer: 'Er staat: jij werkt te hard, neem vrijdag vrij.' },
    checks: [
      { before: 'Zij wacht nooit lang', after: 'de bus.', options: ['op', 'aan', 'in'], answer: 'op' },
      { before: 'Mijn zus', after: 'in een ziekenhuis.', options: ['werkt', 'werk', 'werken'], answer: 'werkt' },
    ],
  },
  listening: {
    title: 'Op het werk',
    script: [
      { speaker: 'A', text: 'Werkt u vandaag?', translation: 'Are you working today?' },
      { speaker: 'B', text: 'Ja, ik werk tot vijf uur. En jij?', translation: 'Yes, I work until five. And you?' },
      { speaker: 'A', text: 'Ik werk ook. Wij werken allebei hard!', translation: 'I work too. We both work hard!' },
      { speaker: 'B', text: 'Klopt, maar zaterdag rusten wij.', translation: 'True, but on Saturday we rest.' },
    ],
    gistQuestion: { question: 'Tot hoe laat werkt B?', options: ['Tot vijf uur', 'Tot zeven uur', 'Tot drie uur'], answerIndex: 0 },
    dictation: { audioText: 'Wij werken allebei hard.', hint: 'Note: wij + -en.', translation: 'We both work hard.' },
    minimalPairs: day5Pairs,
  },
  writing: {
    surgery: {
      translation: 'She works in the hospital.',
      brokenTokens: ['het', 'Zij', 'ziekenhuis.', 'in', 'werkt'],
      correctOrder: ['Zij', 'werkt', 'in', 'het', 'ziekenhuis.'],
      hint: 'Subject + works + place.',
    },
    translations: [
      { promptEn: 'She works in a hospital.', promptAr: 'She works in a hospital.', answer: 'Zij werkt in een ziekenhuis.', alt: ['Ze werkt in een ziekenhuis.'] },
      { promptEn: 'Do you work today?', promptAr: 'Are you working today?', answer: 'Werk je vandaag?', alt: ['Werk jij vandaag?'] },
    ],
    freeWrite: {
      promptEn: 'Write 3 sentences about your work or study day. Use the -t rule.',
      promptAr: 'Write 3 sentences about your workday or studies. Use the -t rule.',
      minSentences: 3,
      sample: 'Ik werk in een winkel. Mijn broer werkt in een ziekenhuis. Wij werken elke dag hard.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Zij werkt in een ziekenhuis.', translation: 'She works in a hospital.' },
      { text: 'Hij werkt elke dag.', translation: 'He works every day.' },
      { text: 'Wij werken allebei hard.', translation: 'We both work hard.' },
      { text: 'Werk jij vandaag?', translation: 'Do you work today?' },
      { text: 'Mijn zus wacht op de bus.', translation: 'My sister is waiting for the bus.' },
    ],
    recall: [
      { scenarioEn: 'Say your sister works in a hospital.', scenarioAr: 'Say that your sister works in a hospital.', cueNl: 'Mijn zus ...', sampleAnswer: 'Mijn zus werkt in een ziekenhuis.', keywords: ['zus', 'werkt'] },
      { scenarioEn: 'Ask if someone works today (no -t).', scenarioAr: 'Ask if they are working today (without -t).', cueNl: 'Werk ...?', sampleAnswer: 'Werk je vandaag?', keywords: ['werk'] },
    ],
  },
};
