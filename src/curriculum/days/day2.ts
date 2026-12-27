// Day 2 — English–Dutch cognates: recognition patterns, final devoicing, ij/ei and false friends.
import type { LessonDraft } from '../kitTypes';
import { c, chk, tok, MINIMAL_PAIRS } from '../kitTypes';

const day2Pairs = [MINIMAL_PAIRS[4], MINIMAL_PAIRS[3], MINIMAL_PAIRS[0], MINIMAL_PAIRS[5]];

export const DAY_2_LESSON: LessonDraft = {
  day: 2,
  title: 'Cognaten: wat je al weet',
  grammarTags: ['cognaten', 'klankverandering', 'ij', 'valse vrienden'],
  concepts: [
    c(
      'COGNATES',
      'Cognates: historic word relatives',
      'English and Dutch are both Germanic. Many words share one origin: water, hand, huis/house, boek/book, school. They are related, not identical: sound and spelling changed over time.',
      {
        type: 'token_sentence',
        tokens: [
          tok(1, 'De', { color: 'blue' }),
          tok(2, 'bank', { en: 'bank' }),
          tok(3, 'is', { color: 'emerald' }),
          tok(4, 'naast', { en: 'next to' }),
          tok(5, 'het', { color: 'orange' }),
          tok(6, 'hotel.', { en: 'hotel' }),
        ],
        translation: 'The bank is next to the hotel.',
      },
      {
        check: chk(
          'Which Dutch word is a cognate of English "water"?',
          ['water', 'boter', 'weer'],
          0,
          'Water and English water share one origin. Boter is butter; weer means weather or again.',
        ),
      },
    ),
    c(
      'SOUND PATTERN',
      'TH → D in many cognates',
      'Old Germanic "th" became "d" in Dutch in many words: think → denken, three → drie, thank → danken, thing → ding. It is a pattern, not a rule for every word: the → de, this → dit, through → door.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'think → "tink"', right: 'think → denken (th → d)' },
          { wrong: 'three → "thrie"', right: 'three → drie' },
          { wrong: 'every th becomes d', right: 'the → de, this → dit, through → door: learn these separately' },
        ],
      },
      { check: chk('Which Dutch word belongs to English "think"?', ['dingen', 'denken', 'tinken'], 1, 'Denken is related to think (th → d). "Tinken" is not a Dutch word; dingen means things.') },
    ),
    c(
      'SOUND & SPELLING',
      'Brood sounds like "broot"',
      'At the end of a word Dutch writes d but says /t/: brood, hond, goed. The spelling keeps d: brood, broodje (there you hear /d/). English d does not become Dutch t in spelling.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'brood is written "broot"', right: 'brood is written with d and sounds like "broot"' },
          { wrong: 'English d becomes Dutch t', right: 'door → deur, drink → drinken, dream → dromen: d often stays d' },
          {
            wrong: 'hond ends with a d sound',
            right: 'hond ends with /t/; in honden you hear the d again',
            note: 'This is final devoicing: it changes the sound, not the spelling.',
          },
        ],
      },
      { check: chk('How do you write "bread" in Dutch?', ['broot', 'brood', 'brot'], 1, 'Brood ends in d in writing, even though the final sound is /t/. In broodje you hear the d again.') },
    ),
    c(
      'SPELLING',
      'IJ and EI sound the same',
      'Dutch has two spellings for the "ay" sound of "say": ij and ei. Related words help you remember: time → tijd, wine → wijn, mine → mijn, ice → ijs. This is a memory hook, not a conversion rule.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'time → "tiem"', right: 'time → tijd (sounds like "tayt")' },
          { wrong: 'wine → "wien"', right: 'wine → wijn (sounds like "wayn")' },
          { wrong: 'lijden and leiden sound different', right: 'lijden and leiden sound the same: both with the "ay" sound' },
        ],
      },
      { check: chk('Which word has the same "ay" sound as "tijd"?', ['deur', 'ei', 'boek'], 1, 'Ei has the same sound as ij in tijd: "ay". Deur has eu; boek has oe.') },
    ),
    c(
      'FALSE FRIENDS',
      'Look-alikes with another meaning',
      'Some Dutch words look English but mean something else. Learn them as separate words: slim = clever (not thin), kind = child (not kind), brief = letter (not brief), room = cream (not room).',
      {
        type: 'contrast_card',
        rows: [
          { wrong: '"slim" = thin', right: 'slim = clever; thin = dun or slank' },
          { wrong: '"kind" = nice', right: 'kind = child; nice = aardig' },
          { wrong: '"brief" = short', right: 'brief = letter; short = kort' },
        ],
      },
      { check: chk('What does "slim" mean in Dutch?', ['thin', 'clever', 'friendly'], 1, 'Slim means clever. "Thin" is dun or slank; "friendly" is vriendelijk.') },
    ),
  ],
  reading: {
    title: 'Een dag in de stad',
    text: 'Sam is een slimme student in Utrecht. Hij woont naast het park en de bank. Vandaag heeft hij een test op de universiteit. Na de les drinkt hij koffie in het café en luistert hij naar muziek. Daarna gaat hij met de bus naar het hotel, want zijn familie komt op bezoek.',
    vocab: [
      { nl: 'student', en: 'student', ar: 'Sounds like stew-DENT (u = French "u")', article: 'de' },
      { nl: 'park', en: 'park', ar: 'Sounds like PARK', article: 'het' },
      { nl: 'test', en: 'test', ar: 'Sounds like TEST', article: 'de' },
      { nl: 'universiteit', en: 'university', ar: 'Sounds like oo-nee-ver-see-TAYT', article: 'de' },
      { nl: 'muziek', en: 'music', ar: 'Sounds like myoo-ZEEK', article: 'de' },
      { nl: 'hotel', en: 'hotel', ar: 'Sounds like hoh-TEL', article: 'het' },
      { nl: 'familie', en: 'family', ar: 'Sounds like fah-MEE-lee', article: 'de' },
      { nl: 'slim', en: 'clever (not thin!)', ar: 'Sounds like SLIM', article: null },
    ],
    gistQuestion: { question: 'Waar woont Sam?', answer: 'Hij woont naast het park en de bank.' },
    checks: [
      { before: 'Zijn familie komt', after: 'bezoek.', options: ['op', 'in', 'naar'], answer: 'op' },
      { before: 'Sam is een', after: 'student in Utrecht.', options: ['slimme', 'dunne', 'korte'], answer: 'slimme' },
    ],
  },
  listening: {
    title: 'In het hotel',
    script: [
      { speaker: 'A', text: 'Goedemiddag, heeft u een kamer voor mij?', translation: 'Good afternoon, do you have a room for me?' },
      { speaker: 'B', text: 'Ja, uw kamer is nummer tien.', translation: 'Yes, your room is number ten.' },
      { speaker: 'A', text: 'Dank u. Is er ook internet?', translation: 'Thank you. Is there also internet?' },
      { speaker: 'B', text: 'Ja, gratis wifi op de kamer.', translation: 'Yes, free Wi-Fi in the room.' },
    ],
    gistQuestion: { question: 'Wat vraagt de gast?', options: ['Of er internet is', 'Of er een restaurant is', 'Of er een taxi is'], answerIndex: 0 },
    dictation: { audioText: 'Is er ook internet?', hint: 'Ask about the internet.', translation: 'Is there also internet?' },
    minimalPairs: day2Pairs,
  },
  writing: {
    surgery: {
      translation: 'The family drinks coffee in the hotel.',
      brokenTokens: ['koffie', 'De', 'in', 'het', 'drinkt', 'familie', 'hotel.'],
      correctOrder: ['De', 'familie', 'drinkt', 'koffie', 'in', 'het', 'hotel.'],
      hint: 'Subject, verb, rest.',
    },
    translations: [
      { promptEn: 'The student studies at the university.', promptAr: 'The student is studying at the university.', answer: 'De student studeert aan de universiteit.', alt: ['De student studeert op de universiteit.'] },
      { promptEn: 'We have a test today.', promptAr: 'We have a test today.', answer: 'Wij hebben vandaag een test.', alt: ['We hebben vandaag een test.', 'Vandaag hebben wij een test.'] },
    ],
    freeWrite: {
      promptEn: 'Write 2 sentences about your family or your study. Use at least 2 cognates.',
      promptAr: 'Write two sentences about your family or studies. Use at least two words similar to English.',
      minSentences: 2,
      sample: 'Mijn familie woont in Caïro. Ik studeer aan de universiteit en heb veel tests.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'De student woont naast het park.', translation: 'The student lives next to the park.' },
      { text: 'Wij hebben vandaag een test.', translation: 'We have a test today.' },
      { text: 'De familie drinkt koffie in het hotel.', translation: 'The family drinks coffee in the hotel.' },
      { text: 'Ik luister naar muziek in het café.', translation: 'I listen to music in the café.' },
      { text: 'Is er ook internet?', translation: 'Is there also internet?' },
    ],
    recall: [
      { scenarioEn: 'Say you have a test today.', scenarioAr: 'Say that you have a test today.', cueNl: 'Ik heb ...', sampleAnswer: 'Ik heb vandaag een test.', keywords: ['heb', 'test'] },
      { scenarioEn: 'Say your family lives in Cairo.', scenarioAr: 'Say that your family lives in Cairo.', cueNl: 'Mijn familie ...', sampleAnswer: 'Mijn familie woont in Caïro.', keywords: ['familie', 'woont'] },
    ],
  },
};
