// Day 4 — pronouns (stressed/unstressed), present tense, inversion and the -t drop with jij/je.
import type { LessonDraft } from '../kitTypes';
import { c, chk, tok, MINIMAL_PAIRS } from '../kitTypes';

const day4Pairs = [MINIMAL_PAIRS[0], MINIMAL_PAIRS[3], MINIMAL_PAIRS[4]];

export const DAY_4_LESSON: LessonDraft = {
  day: 4,
  title: 'Ik, jij, wij: voornaamwoorden, -t & inversie',
  grammarTags: ['pronouns', 'present', 'inversie', 'dt'],
  concepts: [
    c(
      'PRONOUNS',
      'Jij/je, wij/we, zij/ze',
      'Stressed and unstressed forms: jij = je, wij = we, zij = ze. Use the stressed form for contrast: Jij woont hier, niet ik. Use je/we/ze in neutral sentences: Je woont hier. They are not always interchangeable.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Je woont hier, niet hij.', right: 'Jij woont hier, niet hij. (stress on the person)' },
          { wrong: 'Wij is thuis.', right: 'Wij zijn thuis. (wij = we)' },
          {
            wrong: 'Jij is moe.',
            right: 'Jij bent moe. (jij = je)',
            note: 'Unstressed je/we/ze cannot carry contrastive stress; use jij/wij/zij for that.',
          },
        ],
      },
      { check: chk('Which sentence puts the stress on the person?', ['Jij woont hier, niet ik.', 'Je woont hier.', 'We wonen hier.'], 0, 'The stressed form jij shows the contrast with "ik". Je and we are neutral.') },
    ),
    c(
      'PRESENT TENSE',
      'Stem, +t, +en',
      'Present tense: stem for ik, stem + t for jij/hij/zij/het/u, stem + en for wij/jullie/zij (they). Wonen → ik woon, jij woont, hij woont, wij wonen. In a question with jij right after the verb, no -t: Woon jij hier?',
      {
        type: 'formula_pills',
        pills: [
          { label: 'stam (ik woon)', color: 'blue' },
          { label: '+ t (jij/hij woont)', color: 'emerald' },
          { label: '+ en (wij wonen)', color: 'purple' },
        ],
        example: 'Ik woon. Jij woont. Hij woont. Wij wonen. U woont.',
        exampleEn: 'I live. You live. He lives. We live. You (formal) live.',
      },
      { check: chk('Which form goes with "wij"?', ['woont', 'wonen', 'woon'], 1, 'Wij takes the plural -en: wij wonen. Woon goes with ik; woont goes with jij, hij and u.') },
    ),
    c(
      'INVERSION',
      'In Rotterdam woon ik',
      'Put a place or time first? The verb stays in position 2 and the subject moves behind it: Ik woon in Rotterdam. → In Rotterdam woon ik. Vandaag woon ik hier.',
      {
        type: 'animated_swap_sentence',
        baseTokens: [
          tok(1, 'Ik', { slot: 1, role: 'subject' }),
          tok(2, 'woon', { slot: 2, role: 'verb_v2', color: 'emerald', locked: true }),
          tok(3, 'in Rotterdam.', { slot: 3, role: 'place', color: 'sky' }),
        ],
        invertedOrder: ['3', '2', '1'],
        baseLabel: 'Normal: subject first',
        invertedLabel: 'Place first!',
      },
      { check: chk('Which sentence is correct?', ['In Rotterdam ik woon.', 'In Rotterdam woon ik.'], 1, 'Place first? The verb woon stays in position 2 and ik moves to position 3.') },
    ),
    c(
      'QUESTIONS & -T',
      'No -t when jij follows the verb',
      'Statement: Jij werkt. / U werkt. Question with jij or je: Werk jij? / Werk je? (no -t). Question with u: Werkt u? (keep -t). Hij/zij always keep -t: Hij werkt.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Werkt jij vandaag?', right: 'Werk jij vandaag? (no -t with jij)' },
          { wrong: 'Werk u vandaag?', right: 'Werkt u vandaag? (u keeps -t)' },
          {
            wrong: 'Hij werk hier.',
            right: 'Hij werkt hier.',
            note: 'Statement → question: Jij woont hier. → Woon jij hier?',
          },
        ],
      },
      { check: chk('Which question with "jij" is correct?', ['Werk jij vandaag?', 'Werkt jij vandaag?'], 0, 'Jij comes right after the verb, so the verb drops -t: Werk jij vandaag? "Werkt jij" is wrong.') },
    ),
    c(
      'WORD ORDER',
      'Mix the patterns',
      'Move between the three patterns: Jij woont hier. → Woon jij hier? → Vandaag woon ik hier. The verb is in position 2, or first in a yes/no question. The subject follows or precedes it.',
      {
        type: 'token_sentence',
        tokens: [
          tok(1, 'Vandaag', { color: 'sky', role: 'time' }),
          tok(2, 'woon', { color: 'emerald', role: 'verb_v2' }),
          tok(3, 'ik', { color: 'blue', role: 'subject' }),
          tok(4, 'hier.', {}),
        ],
        translation: 'Today I live here.',
      },
      {
        check: chk(
          'Which sentence is correct?',
          ['Vandaag woon ik hier.', 'Vandaag ik woon hier.', 'Vandaag woont ik hier.'],
          0,
          'Time first → verb woon in position 2 → subject ik. "Ik" takes woon, not woont; the subject cannot stay in position 2 after a time word.',
        ),
      },
    ),
  ],
  reading: {
    title: 'Nieuwe buren',
    text: 'Hoi! Wij zijn Tom en Emma. Wij wonen sinds maandag in deze straat. Tom werkt in een winkel en Emma werkt op een school. In het weekend koken wij graag voor vrienden. Woon jij ook in deze buurt? Kom je zaterdag gezellig langs? Wij hebben altijd koffie!',
    vocab: [
      { nl: 'buren', en: 'neighbours', ar: 'Sounds like BEW-run (uu)', article: null },
      { nl: 'sinds', en: 'since', ar: 'Sounds like SINDS', article: null },
      { nl: 'winkel', en: 'shop', ar: 'Sounds like VIN-kul', article: 'de' },
      { nl: 'weekend', en: 'weekend', ar: 'Sounds like WEEK-ent', article: 'het' },
      { nl: 'vrienden', en: 'friends', ar: 'Sounds like VREEN-dun', article: null },
      { nl: 'buurt', en: 'neighbourhood', ar: 'Sounds like BEWRT (uu)', article: 'de' },
      { nl: 'langs', en: 'by, past (langs komen = come by)', ar: 'Sounds like LAHNGS', article: null },
      { nl: 'altijd', en: 'always', ar: 'Sounds like AHL-tayt (ij = "ay")', article: null },
    ],
    gistQuestion: {
      question: 'Welke twee vragen stellen Tom en Emma?',
      answer: 'Woon jij ook in deze buurt? Kom je zaterdag gezellig langs?',
    },
    checks: [
      { before: 'Tom werkt in een winkel en Emma werkt', after: 'een school.', options: ['op', 'in', 'aan'], answer: 'op' },
      { before: 'Kom je zaterdag gezellig', after: '?', options: ['langs', 'naar', 'op'], answer: 'langs' },
    ],
  },
  listening: {
    title: 'In de klas',
    script: [
      { speaker: 'A', text: 'Hoi, ik ben Emma. Woon jij hier?', translation: 'Hi, I am Emma. Do you live here?' },
      { speaker: 'B', text: 'Ja, ik woon in Utrecht. En jij?', translation: 'Yes, I live in Utrecht. And you?' },
      { speaker: 'A', text: 'Ik woon ook in Utrecht. Werk jij of studeer je?', translation: 'I also live in Utrecht. Do you work or study?' },
      { speaker: 'B', text: 'Ik studeer. En jij werkt zeker?', translation: 'I study. And you work, right?' },
    ],
    gistQuestion: { question: 'Waar wonen Emma en de ander?', options: ['Allebei in Utrecht', 'Allebei in Rotterdam', 'In Amsterdam'], answerIndex: 0 },
    dictation: { audioText: 'Woon jij hier?', hint: 'Yes/no question without -t.', translation: 'Do you live here?' },
    minimalPairs: day4Pairs,
  },
  writing: {
    surgery: {
      translation: 'Do you live in Utrecht?',
      brokenTokens: ['jij', 'Utrecht?', 'Woon', 'in'],
      correctOrder: ['Woon', 'jij', 'in', 'Utrecht?'],
      hint: 'Verb first, no -t with jij.',
    },
    translations: [
      { promptEn: 'Do you work or study?', promptAr: 'Do you work or study?', answer: 'Werk je of studeer je?', alt: ['Werk jij of studeer jij?', 'Werk jij of studeer je?'] },
      { promptEn: 'We live in Rotterdam.', promptAr: 'We live in Rotterdam.', answer: 'Wij wonen in Rotterdam.', alt: ['We wonen in Rotterdam.', 'In Rotterdam wonen wij.'] },
    ],
    freeWrite: {
      promptEn: 'Write 3 sentences: who are you, where do you live, what do you do?',
      promptAr: 'Write 3 sentences: who you are, where you live, and what you do.',
      minSentences: 3,
      sample: 'Ik ben Sam. Ik woon in Utrecht. Ik studeer en ik werk in een café.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Wij wonen in deze straat.', translation: 'We live in this street.' },
      { text: 'Woon jij ook in deze buurt?', translation: 'Do you also live in this neighbourhood?' },
      { text: 'Ik woon in Utrecht.', translation: 'I live in Utrecht.' },
      { text: 'Werk je of studeer je?', translation: 'Do you work or study?' },
      { text: 'Wij hebben altijd koffie!', translation: 'We always have coffee!' },
    ],
    recall: [
      { scenarioEn: 'Say you live in Rotterdam.', scenarioAr: 'Say that you live in Rotterdam.', cueNl: 'Ik woon ...', sampleAnswer: 'Ik woon in Rotterdam.', keywords: ['woon', 'rotterdam'] },
      { scenarioEn: 'Ask where someone lives (without -t).', scenarioAr: 'Ask someone where they live (without -t).', cueNl: 'Waar ...?', sampleAnswer: 'Waar woon jij?', keywords: ['woon'] },
    ],
  },
};
