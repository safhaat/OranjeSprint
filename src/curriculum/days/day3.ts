// Day 3 — zijn and hebben: full paradigms (including u), common mistakes and V2 inversion.
import type { LessonDraft } from '../kitTypes';
import { c, chk, tok, MINIMAL_PAIRS } from '../kitTypes';

const day3Pairs = [MINIMAL_PAIRS[0], MINIMAL_PAIRS[5], MINIMAL_PAIRS[3]];

export const DAY_3_LESSON: LessonDraft = {
  day: 3,
  title: 'Zijn & hebben',
  grammarTags: ['zijn', 'hebben', 'present', 'v2'],
  concepts: [
    c(
      'ZIJN • TO BE',
      'Zijn: ik ben, jij bent, hij is',
      'Present tense: ik ben, jij/je bent, hij/zij/het is, wij/we zijn, jullie zijn, u bent. Use it for who or how someone is: Ik ben moe. Hij is thuis. U bent nieuw hier.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'ik ben', color: 'blue' },
          { label: 'jij/je bent', color: 'sky' },
          { label: 'hij/zij/het is', color: 'orange' },
          { label: 'wij/we zijn', color: 'emerald' },
          { label: 'jullie zijn', color: 'teal' },
          { label: 'u bent', color: 'purple' },
        ],
        example: 'Ik ben moe. Jij bent blij. Hij is thuis. Wij zijn hier. U bent nieuw.',
        exampleEn: 'I am tired. You are happy. He is home. We are here. You (formal) are new.',
      },
      { check: chk('Welke vorm hoort bij "wij"?', ['wij bent', 'wij is', 'wij zijn'], 2, 'Wij takes zijn: wij zijn. Bent goes with jij and u; is goes with hij, zij and het.') },
    ),
    c(
      'HEBBEN • TO HAVE',
      'Hebben: ik heb, jij hebt, hij heeft',
      'Present tense: ik heb, jij/je hebt, hij/zij/het heeft, wij/we hebben, jullie hebben, u hebt or u heeft (both are correct). Use it for what someone has: Ik heb een fiets. Heeft u koffie?',
      {
        type: 'formula_pills',
        pills: [
          { label: 'ik heb', color: 'blue' },
          { label: 'jij/je hebt', color: 'sky' },
          { label: 'hij/zij/het heeft', color: 'orange' },
          { label: 'wij/we hebben', color: 'emerald' },
          { label: 'jullie hebben', color: 'teal' },
          { label: 'u hebt / u heeft', color: 'purple' },
        ],
        example: 'Ik heb een fiets. Jij hebt tijd. Zij heeft koffie. Wij hebben les. U hebt gelijk.',
        exampleEn: 'I have a bike. You have time. She has coffee. We have class. You (formal) are right.',
      },
      { check: chk('Welke vorm hoort bij "jullie"?', ['jullie hebt', 'jullie hebben', 'jullie heeft'], 1, 'Jullie takes hebben, the same as wij: jullie hebben.') },
    ),
    c(
      'CONTRAST',
      'Common mistakes with zijn and hebben',
      'Watch the subject: ik → ben/heb, jij → bent/hebt, hij/zij/het → is/heeft, wij/jullie → zijn/hebben, u → bent/hebt of heeft. Use jij for emphasis or questions, je in neutral sentences: Je hebt tijd. / Heb je tijd?',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik is blij.', right: 'Ik ben blij.' },
          { wrong: 'Hij heb een hond.', right: 'Hij heeft een hond.' },
          { wrong: 'Wij bent thuis.', right: 'Wij zijn thuis.' },
          { wrong: 'Jullie heeft les.', right: 'Jullie hebben les.' },
        ],
      },
      { check: chk('Which sentence is correct?', ['Zij heeft een boek.', 'Zij hebt een boek.', 'Zij hebben een boek.'], 0, 'Zij (she) takes heeft. Hebt goes with jij and u; hebben goes with wij, jullie and zij (they).') },
    ),
    c(
      'WORD ORDER • V2',
      'Vandaag ben ik thuis',
      'The verb stays in position 2. Start with time or place? Then the subject moves behind the verb: Ik ben vandaag thuis. → Vandaag ben ik thuis. Morgen heb ik les. Nu is hij moe.',
      {
        type: 'animated_swap_sentence',
        baseTokens: [
          tok(1, 'Ik', { slot: 1, role: 'subject' }),
          tok(2, 'ben', { slot: 2, role: 'verb_v2', color: 'emerald', locked: true }),
          tok(3, 'vandaag', { slot: 3, role: 'time', color: 'sky' }),
          tok(4, 'thuis.', { slot: 4 }),
        ],
        invertedOrder: ['3', '2', '1', '4'],
        baseLabel: 'Normal: subject first',
        invertedLabel: 'Today first!',
      },
      { check: chk('Which sentence is correct?', ['Vandaag ik ben thuis.', 'Vandaag ben ik thuis.'], 1, 'After "Vandaag" the verb ben comes first, then the subject ik. The verb never leaves position 2.') },
    ),
    c(
      'CONTRAST',
      'Why the subject moves',
      'Time or place first? Verb 2, subject 3: Vandaag heb ik koffie. Morgen ben ik vrij. In a yes/no question the verb is first: Heb je koffie? Ben je moe?',
      {
        type: 'token_sentence',
        tokens: [
          tok(1, 'Vandaag', { color: 'sky', role: 'time' }),
          tok(2, 'heb', { color: 'emerald', role: 'verb_v2' }),
          tok(3, 'ik', { color: 'blue', role: 'subject' }),
          tok(4, 'koffie.', {}),
        ],
        translation: 'Today I have coffee.',
      },
      { check: chk('Which sentence is correct?', ['Morgen ik ben vrij.', 'Morgen ben ik vrij.'], 1, 'Time word first puts the verb in position 2: Morgen ben ik vrij.') },
    ),
  ],
  reading: {
    title: 'Een berichtje van Omar',
    text: 'Hoi Lisa, Ik ben Omar en ik ben nieuw in de klas. Ik heb een vraag: is de les morgen vroeg? Ik ben nog moe, want ik kom uit Caïro. Mijn broer is hier ook student. Wij hebben een klein huis, maar het is heel gezellig. Tot morgen! Omar',
    vocab: [
      { nl: 'nieuw', en: 'new', ar: 'Sounds like NEEW', article: null },
      { nl: 'klas', en: 'class (group of students)', ar: 'Sounds like KLAS', article: 'de' },
      { nl: 'vraag', en: 'question', ar: 'Sounds like VRAKH (g = throat sound)', article: 'de' },
      { nl: 'morgen', en: 'tomorrow', ar: 'Sounds like MOR-khun', article: null },
      { nl: 'vroeg', en: 'early', ar: 'Sounds like VROOKH (g = throat sound)', article: null },
      { nl: 'moe', en: 'tired', ar: 'Sounds like MOO (oe)', article: null },
      { nl: 'broer', en: 'brother', ar: 'Sounds like BROOR', article: 'de' },
      { nl: 'gezellig', en: 'cosy, nice', ar: 'Sounds like khuh-ZEL-lukh', article: null },
      { nl: 'maar', en: 'but', ar: 'Sounds like MAHR', article: null },
    ],
    gistQuestion: { question: 'Wat vraagt Omar in zijn bericht?', answer: 'Ik heb een vraag: is de les morgen vroeg?' },
    checks: [
      { before: 'Wij hebben een klein huis,', after: 'het is heel gezellig.', options: ['maar', 'en', 'omdat'], answer: 'maar' },
      { before: 'Ik ben nog moe, want ik kom', after: 'Caïro.', options: ['uit', 'van', 'naar'], answer: 'uit' },
    ],
  },
  listening: {
    title: 'Op de eerste dag',
    script: [
      { speaker: 'A', text: 'Hallo! Ben jij de nieuwe student?', translation: 'Hello! Are you the new student?' },
      { speaker: 'B', text: 'Ja, ik ben Omar. Ik kom uit Egypte.', translation: 'Yes, I am Omar. I come from Egypt.' },
      { speaker: 'A', text: 'Welkom! Heb je al een boek?', translation: 'Welcome! Do you already have a book?' },
      { speaker: 'B', text: 'Nee, ik heb nog geen boek.', translation: 'No, I do not have a book yet.' },
    ],
    gistQuestion: { question: 'Wat heeft Omar nog niet?', options: ['Een boek', 'Een fiets', 'Een huis'], answerIndex: 0 },
    dictation: { audioText: 'Ik ben Omar en ik kom uit Egypte.', hint: 'Introduce yourself with "ik ben".', translation: 'I am Omar and I come from Egypt.' },
    minimalPairs: day3Pairs,
  },
  writing: {
    surgery: {
      translation: 'We have no class today.',
      brokenTokens: ['geen', 'Wij', 'vandaag', 'les.', 'hebben'],
      correctOrder: ['Wij', 'hebben', 'vandaag', 'geen', 'les.'],
      hint: 'Verb in position 2, "geen" before the noun.',
    },
    translations: [
      { promptEn: 'I am tired, but I am happy.', promptAr: "I'm tired, but happy.", answer: 'Ik ben moe, maar ik ben blij.', alt: ['Ik ben moe, maar blij.'] },
      { promptEn: 'Do you have coffee?', promptAr: 'Do you have coffee?', answer: 'Heb je koffie?', alt: ['Heb jij koffie?'] },
    ],
    freeWrite: {
      promptEn: 'Write 3 sentences about yourself with zijn and hebben.',
      promptAr: 'Write 3 sentences about yourself using zijn and hebben.',
      minSentences: 3,
      sample: 'Ik ben Omar. Ik heb een broer en een zus. Wij zijn studenten in Utrecht.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Ik ben Omar en ik kom uit Egypte.', translation: 'I am Omar and I come from Egypt.' },
      { text: 'Ik heb een vraag.', translation: 'I have a question.' },
      { text: 'Wij hebben een klein huis.', translation: 'We have a small house.' },
      { text: 'Het is heel gezellig.', translation: 'It is very cosy.' },
      { text: 'Heb je koffie?', translation: 'Do you have coffee?' },
    ],
    recall: [
      { scenarioEn: 'Introduce yourself.', scenarioAr: 'Introduce yourself.', cueNl: 'Ik ben ...', sampleAnswer: 'Ik ben Omar en ik kom uit Egypte.', keywords: ['ik ben'] },
      { scenarioEn: 'Say you are tired but happy.', scenarioAr: "Say that you're tired but happy.", cueNl: 'Ik ben moe, maar ...', sampleAnswer: 'Ik ben moe, maar ik ben blij.', keywords: ['ben', 'moe'] },
    ],
  },
};
