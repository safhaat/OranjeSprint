// Day 1 — Dutch pronunciation: uu, eu, ui, oe and g/ch. Each sound has rule, examples, a contrast and a check.
import type { LessonDraft } from '../kitTypes';
import { c, chk, MINIMAL_PAIRS } from '../kitTypes';

const day1Pairs = [MINIMAL_PAIRS[0], MINIMAL_PAIRS[3], MINIMAL_PAIRS[4], MINIMAL_PAIRS[5]];

export const DAY_1_LESSON: LessonDraft = {
  day: 1,
  title: 'De ronde klinkers: uu, eu, ui, oe',
  grammarTags: ['uitspraak', 'klinkers', 'uu', 'eu', 'ui', 'oe', 'g/ch'],
  concepts: [
    c(
      'UU • /y(ː)/',
      'UU: round lips, tongue high',
      'Like French "tu" or German "über". Examples: uur, muur, duur. Common mistake: saying "oo" as in boot. Contrast: duur (uu) vs deur (eu).',
      {
        type: 'mouth_shape',
        sound: 'uu',
        example: 'uur — muur — duur',
        tipEn: 'Round your lips tight and keep your tongue high and forward. It is not "oo" as in boot.',
        tipAr: 'Round lips and try to say "ee" through them. Compare: uu in duur vs oe in boek.',
      },
      { check: chk('Welk woord heeft de uu-klank van "uur"?', ['boek', 'duur', 'deur'], 1, 'Duur has the long uu /yː/. Boek has oe; deur has eu.') },
    ),
    c(
      'EU • /ø(ː)/',
      'EU: like French "peu"',
      'Like French "peu" or German "schön". Examples: deur, scheur, leuk. Common mistake: using uu here. Contrast: deur (eu) vs duur (uu).',
      {
        type: 'mouth_shape',
        sound: 'eu',
        example: 'deur — scheur — leuk',
        tipEn: 'Lips rounded, tongue forward, like French "peu". Say deur and duur one after the other to hear the difference.',
        tipAr: 'Like "eu" in French "peu". Round your lips and move the tongue forward.',
      },
      { check: chk('Welk woord heeft de eu-klank van "deur"?', ['duur', 'scheur', 'huis'], 1, 'Scheur has eu /øː/. Duur has uu; huis has ui.') },
    ),
    c(
      'UI • /œy/',
      'UI: one gliding sound',
      'Start with "uh" and glide to a rounded "oo" in one sound. Examples: huis, muis, buik. Common mistake: "how" or two sounds. Contrast: huis (ui) vs heus (eu).',
      {
        type: 'mouth_shape',
        sound: 'ui',
        example: 'huis — muis — tuin',
        tipEn: 'One vowel: start from "uh" and round your lips toward "oo". Not "ow" in how and not "oo-ee".',
        tipAr: 'Say "uh" and round your lips into "oo" in one movement. Not like English "house".',
      },
      { check: chk('Welk woord heeft de ui-klank?', ['boek', 'buik', 'deur'], 1, 'Buik has ui /œy/. Boek has oe; deur has eu.') },
    ),
    c(
      'OE • /u(ː)/',
      'OE: the "oo" of boot',
      'Like "oo" in English "boot", with round lips. Examples: boek, brood, voet. Common mistake: mixing oe with uu. Contrast: boek (oe) vs buur (uu).',
      {
        type: 'mouth_shape',
        sound: 'oe',
        example: 'boek — brood — voet',
        tipEn: 'Like "oo" in boot. Round your lips and open them a little. Shorter than Dutch uu.',
        tipAr: 'Like "oo" in English "boot". Compare: oe in boek vs uu in buur.',
      },
      { check: chk('Welk woord heeft de oe-klank?', ['brood', 'blij', 'tijd'], 0, 'Brood has oe /uː/. Blij and tijd have ij/ei.') },
    ),
    c(
      'G & CH',
      'G and CH: throat sounds',
      'CH is voiceless /x/ as in "nacht". In the north g is often the same hard sound: goed. In the south g can be softer and voiced. It is never English "g" or "ch".',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'goed with English g in "good"', right: 'goed with a hard throat "kh" in most of the Netherlands' },
          { wrong: 'ch like "ch" in "cheese"', right: 'ch is voiceless /x/: nacht, lachen, school' },
          {
            wrong: 'every Dutch speaker says g the same way',
            right: 'north: harder g (/x/); south: softer, voiced g (/ɣ/)',
            note: 'Arabic خ is close to Dutch ch; غ is close to the softer southern g. Dutch g is not identical everywhere.',
          },
        ],
      },
      {
        check: chk(
          'Which statement about Dutch g is correct?',
          ['Every region pronounces g the same way.', 'In the north g is often a hard throat sound; in the south it can be softer.', 'G sounds like English g in "good".'],
          1,
          'Dutch g varies by region. In the north it is often the hard sound of ch; in the south it can be softer. English "g" is never right.',
        ),
      },
    ),
    c(
      'MINIMAL PAIRS',
      'Listen, identify, repeat',
      'Listen to both words, then say them out loud. Tap each word to hear it. Contrasts: uu/eu, ui/eu, oe/ui, uu/oo.',
      { type: 'minimal_pairs', pairs: day1Pairs },
      { check: chk('Welk woord heeft de ui-klank?', ['duur', 'buik', 'deur'], 1, 'Buik has ui. Duur has uu; deur has eu.') },
    ),
  ],
  reading: {
    title: 'Een ochtend in Utrecht',
    text: 'Het is maandagochtend. Lisa woont in een oud huis in Utrecht. De deur staat open en buiten loopt een muis over de straat. Lisa drinkt koffie en eet een broodje met kaas. Om acht uur pakt ze haar fiets en gaat ze naar school. Daar leest ze een boek.',
    vocab: [
      { nl: 'huis', en: 'house', ar: 'Sounds like HOICE (ui)', article: 'het' },
      { nl: 'deur', en: 'door', ar: 'Sounds like DEWR (eu)', article: 'de' },
      { nl: 'muis', en: 'mouse', ar: 'Sounds like MOICE (ui)', article: 'de' },
      { nl: 'uur', en: "hour / o'clock", ar: 'Sounds like EWR (uu)', article: 'het' },
      { nl: 'broodje', en: 'roll / sandwich', ar: 'Sounds like BROAT-yuh', article: 'het' },
      { nl: 'school', en: 'school', ar: 'Sounds like SKOHL (ch = /x/)', article: 'de' },
      { nl: 'boek', en: 'book', ar: 'Sounds like BOOK (oe)', article: 'het' },
      { nl: 'koffie', en: 'coffee', ar: 'Sounds like KOH-fee', article: 'de' },
    ],
    gistQuestion: { question: 'Waar gaat Lisa om acht uur naartoe?', answer: 'Om acht uur pakt ze haar fiets en gaat ze naar school.' },
    checks: [
      { before: 'Lisa drinkt koffie en eet een broodje', after: 'kaas.', options: ['met', 'op', 'naar'], answer: 'met' },
      { before: 'Buiten loopt een muis', after: 'de straat.', options: ['over', 'aan', 'in'], answer: 'over' },
    ],
  },
  listening: {
    title: 'In het café',
    script: [
      { speaker: 'A', text: 'Goedemorgen! Wat wilt u drinken?', translation: 'Good morning! What would you like to drink?' },
      { speaker: 'B', text: 'Ik wil graag koffie en een broodje kaas.', translation: 'I would like coffee and a cheese roll.' },
      { speaker: 'A', text: 'Nog iets te drinken?', translation: 'Anything else to drink?' },
      { speaker: 'B', text: 'Nee, dank u.', translation: 'No, thank you.' },
    ],
    gistQuestion: { question: 'Wat bestelt de klant?', options: ['Koffie en een broodje kaas', 'Thee en een appel', 'Melk en vis'], answerIndex: 0 },
    dictation: { audioText: 'Ik wil graag koffie.', hint: 'Order coffee.', translation: 'I would like coffee.' },
    minimalPairs: day1Pairs,
  },
  writing: {
    surgery: { translation: 'Lisa drinks coffee with milk.', brokenTokens: ['met', 'Lisa', 'melk.', 'koffie', 'drinkt'], correctOrder: ['Lisa', 'drinkt', 'koffie', 'met', 'melk.'], hint: 'Subject + verb + rest.' },
    translations: [
      { promptEn: 'I would like coffee, please.', promptAr: 'Order a coffee politely.', answer: 'Ik wil graag koffie, alstublieft.', alt: ['Ik wil graag een koffie, alstublieft.', 'Mag ik een koffie, alstublieft?'] },
      { promptEn: 'The house is small.', promptAr: 'Say that the house is small.', answer: 'Het huis is klein.', alt: ['Het huisje is klein.'] },
    ],
    freeWrite: {
      promptEn: 'Write 2 short sentences with the words: huis, koffie, fiets.',
      promptAr: 'Write two short sentences using: huis, koffie, fiets.',
      minSentences: 2,
      sample: 'Mijn huis is klein. Ik drink koffie en ga met de fiets naar school.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Het huis is duur.', translation: 'The house is expensive.', focus: 'ui + uu' },
      { text: 'De deur van de schuur is open.', translation: 'The barn door is open.', focus: 'eu + uu' },
      { text: 'Ik lees een boek op school.', translation: 'I read a book at school.', focus: 'oe' },
      { text: 'De muur is groen.', translation: 'The wall is green.', focus: 'uu + oe' },
      { text: 'Goedemorgen, ik heet Anne.', translation: 'Good morning, my name is Anne.', focus: 'g = throat sound' },
    ],
    recall: [
      { scenarioEn: 'Order a coffee in a Dutch café.', scenarioAr: 'Order a coffee in a Dutch cafe.', cueNl: 'Ik wil graag ...', sampleAnswer: 'Ik wil graag koffie, alstublieft.', keywords: ['koffie', 'graag'] },
      { scenarioEn: 'Say that you live in a small house.', scenarioAr: 'Say that you live in a small house.', cueNl: 'Ik woon ...', sampleAnswer: 'Ik woon in een klein huis.', keywords: ['woon', 'huis'] },
    ],
  },
};

