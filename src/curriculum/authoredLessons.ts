// Pre-authored, fully offline AST lessons for Days 1-5.
import type { LessonAst, SpeakingBlock } from '../types';
import { c, chk, tok, MINIMAL_PAIRS } from './kitTypes';
import { bossForDay } from './kits';

/** Authored lessons omit the boss; withBoss() attaches the phase-1 boss at the bottom. */
type LessonDraft = Omit<LessonAst, 'speaking'> & { speaking: Omit<SpeakingBlock, 'boss'> };

const pairs = MINIMAL_PAIRS.slice(0, 4);

export const DAY_1_LESSON: LessonDraft = {
  day: 1,
  title: 'De vier ronde klinkers',
  grammarTags: ['uitspraak', 'klinkers', 'ui', 'eu', 'uu', 'oe', 'g/ch'],
  concepts: [
    c('PRONUNCIATION', 'ui: lips like a kiss', 'Round your lips as if you are giving a kiss. Your tongue moves forward: huis sounds between "hais" and "hois".', {
      type: 'mouth_shape',
      sound: 'ui',
      example: 'huis — muis — tuin',
      tipEn: 'Round your lips tightly and glide from "uh" to "y".',
      tipAr: 'Round your lips as if to kiss, and make the sound from between them: hice.',
    }, { ruleArHint: 'Round your lips as if to kiss, and the sound is between \'ee\' and \'ow\'.', check: chk('Welk woord heeft de "ui"-klank?', ['boek', 'huis', 'deur'], 1) }),
    c('PRONUNCIATION', 'eu & uu: the French "ü"', 'eu and uu sound like the French "u" in "tu". Round your lips and keep your tongue high: deur, uur, muur.', {
      type: 'mouth_shape',
      sound: 'uu',
      example: 'uur — muur — duur',
      tipEn: 'Like French "tu" or German "über".',
      tipAr: 'Like \'ew\' in French: round your lips and say \'ee\' at the same time.',
    }, { check: chk('Welk woord heeft de "uu"-klank?', ['vis', 'uur', 'kaas'], 1) }),
    c('PRONUNCIATION', 'oe: the "oo" of boot', 'oe sounds like the English "oo" in "boot". Make your lips round but slightly bigger than with uu: boek, brood, school.', {
      type: 'mouth_shape',
      sound: 'oe',
      example: 'boek — brood — school',
      tipEn: 'Like "oo" in English "boot".',
      tipAr: 'Like "oo" in the word boot: round your lips and open them slightly.',
    }, { check: chk('Welk woord heeft de "oe"-klank?', ['brood', 'blij', 'tijd'], 0) }),
    c('MINIMAL PAIRS', 'Can you hear the difference?', 'ui, eu, uu and oe look similar. Listen to the pairs and tap on each word to hear it.', {
      type: 'minimal_pairs',
      pairs,
    }, { check: chk('Welk woord rijmt op "uur"?', ['oor', 'duur', 'deur'], 1) }),
    c('G & CH', 'G = gh, CH = kh', 'The Dutch g is a throaty sound (like Arabic gh), and ch is a hard kh. "goed" sounds like "khoot" and "nacht" like "nahkt".', {
      type: 'contrast_card',
      rows: [
        { wrong: 'goed with an English g', right: 'goed with a throaty g — sounds like "khoot"' },
        { wrong: 'nacht with "tsj"', right: 'nacht with hard ch — sounds like "nahkt"' },
        { wrong: 'rijst and reist sound different', right: 'ij and ei sound exactly the same' },
      ],
    }, { check: chk('Welke klank heeft de "g" in "goed"?', ['gh', 'kh', 'j'], 0) }),
  ],
  reading: {
    title: 'Een dag in Utrecht',
    text: 'Het is maandagochtend. Lisa woont in een oud huis in Utrecht. Ze drinkt koffie met warme melk en eet een broodje met kaas. Buiten loopt een muis over de straat. Lisa pakt haar fiets en gaat naar school. Om acht uur begint de les.',
    vocab: [
      { nl: 'koffie', en: 'coffee', ar: 'Sounds like KOH-fee', article: 'de' },
      { nl: 'broodje', en: 'sandwich', ar: 'Sounds like BROHT-yuh', article: 'het' },
      { nl: 'muis', en: 'mouse', ar: 'Sounds like MOICE (ui = "ow" in "how", lips round)', article: 'de' },
      { nl: 'fiets', en: 'bicycle', ar: 'Sounds like FEETS', article: 'de' },
      { nl: 'school', en: 'school', ar: 'Sounds like SKOHL (ch = throaty "kh")', article: 'de' },
    ],
    gistQuestion: { question: 'Waar gaat Lisa naartoe?', answer: 'Lisa pakt haar fiets en gaat naar school.' },
    checks: [{ before: 'Ze drinkt koffie', after: 'warme melk.', options: ['met', 'op', 'naar'], answer: 'met' }],
  },
  listening: {
    title: 'In het café',
    script: [
      { speaker: 'A', text: 'Goedemorgen! Wat wilt u drinken?', translation: 'Good morning! What would you like to drink?' },
      { speaker: 'B', text: 'Ik wil graag koffie en een broodje kaas.', translation: 'I would like coffee and a cheese sandwich.' },
      { speaker: 'A', text: 'Nog iets te drinken?', translation: 'Anything else to drink?' },
      { speaker: 'B', text: 'Nee, dank u.', translation: 'No, thank you.' },
    ],
    gistQuestion: { question: 'Wat bestelt de klant?', options: ['Koffie en een broodje kaas', 'Thee en een appel', 'Melk en vis'], answerIndex: 0 },
    dictation: { audioText: 'Ik wil graag koffie.', hint: 'Order coffee.', translation: 'I would like coffee.' },
    minimalPairs: MINIMAL_PAIRS.slice(0, 4),
  },
  writing: {
    surgery: { translation: 'Lisa drinks coffee with milk.', brokenTokens: ['met', 'Lisa', 'melk.', 'koffie', 'drinkt'], correctOrder: ['Lisa', 'drinkt', 'koffie', 'met', 'melk.'], hint: 'Subject + verb + rest.' },
    translations: [
      { promptEn: 'I would like coffee, please.', promptAr: 'I\'d like a coffee please.', answer: 'Ik wil graag koffie, alstublieft.', alt: ['Ik wil koffie, graag.'] },
      { promptEn: 'The house is small.', promptAr: 'The house is small.', answer: 'Het huis is klein.' },
    ],
    freeWrite: {
      promptEn: 'Write 2 short sentences with the words: huis, koffie, fiets.',
      promptAr: 'Write two short sentences using the words: huis, koffie, fiets.',
      minSentences: 2,
      sample: 'Mijn huis is klein. Ik drink koffie en ga met de fiets naar school.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Goedemorgen, ik wil graag koffie.', translation: 'Good morning, I would like coffee.', focus: 'g = gh' },
      { text: 'Het huis is klein.', translation: 'The house is small.', focus: 'ui' },
      { text: 'De fiets staat bij de deur.', translation: 'The bicycle is at the door.', focus: 'eu' },
      { text: 'Ik eet een broodje met kaas.', translation: 'I eat a cheese sandwich.', focus: 'oe' },
      { text: 'De muis loopt door de straat.', translation: 'The mouse walks through the street.', focus: 'ui' },
    ],
    recall: [
      { scenarioEn: 'Order a coffee in a Dutch café.', scenarioAr: 'Order a coffee in a Dutch cafe.', cueNl: 'Ik wil graag ...', sampleAnswer: 'Ik wil graag koffie, alstublieft.', keywords: ['koffie', 'graag'] },
      { scenarioEn: 'Say that you live in a small house.', scenarioAr: 'Say that you live in a small house.', cueNl: 'Ik woon ...', sampleAnswer: 'Ik woon in een klein huis.', keywords: ['woon', 'huis'] },
    ],
  },
};

export const DAY_2_LESSON: LessonDraft = {
  day: 2,
  title: 'Cognaten-explosie',
  grammarTags: ['cognaten', 'th→d', 'd→t', 'ij', 'klinkers'],
  concepts: [
    c('COGNATES', 'th → d', 'The English th-sound often becomes d in Dutch: think → denken, three → drie, thank → danken.', {
      type: 'contrast_card',
      rows: [
        { wrong: 'think → "tink"', right: 'think → denken (th → d)' },
        { wrong: 'three → "thrie"', right: 'three → drie' },
        { wrong: 'thank → "thank"', right: 'thank → danken' },
      ],
    }, { check: chk('Welk Nederlands woord hoort bij "thing"?', ['ding', 'tink', 'thing'], 0) }),
    c('COGNATES', 'd → t', 'The English d often becomes a t: bread → brood, heart → hart, street → straat. You already know hundreds of words!', {
      type: 'formula_pills',
      pills: [
        { label: 'bread', color: 'blue' },
        { label: 'd → t', color: 'purple' },
        { label: 'brood', color: 'emerald' },
      ],
      example: 'bread → brood, heart → hart, street → straat',
      exampleEn: 'English d often becomes Dutch t.',
    }, { check: chk('Wat hoort bij "bread"?', ['brood', 'broot', 'broad'], 0) }),
    c('COGNATES', 'i/y → ij, sounds like "ai"', 'English i or y often becomes ij: tijd, wijn, mijn, ijs. IJ and ei sound exactly the same: both "ai".', {
      type: 'contrast_card',
      rows: [
        { wrong: 'time = "tiem"', right: 'time → tijd (klinkt als "tait")' },
        { wrong: 'wine = "wien"', right: 'wine → wijn' },
        { wrong: 'mine = "mien"', right: 'mine → mijn' },
      ],
    }, { check: chk('Welke spelling klinkt hetzelfde als "tijd"?', ['teid', 'tiet', 'ted'], 0, 'ij and ei both sound like "ai".') }),
    c('COGNATES', 'Cognates in a sentence', 'Many Dutch words look almost like English. Recognize them and you will read a text much faster.', {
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
    }, { ruleEnHint: 'Tap a word to hear it and see the English clue.', check: chk('Welk woord is bijna hetzelfde als het Engelse "hotel"?', ['bank', 'hotel', 'naast'], 1) }),
  ],
  reading: {
    title: 'Een dag in de stad',
    text: 'Sam is een student in Utrecht. Hij woont naast het park en de bank. Vandaag heeft hij een test op de universiteit. Na de les drinkt hij koffie in het café en luistert hij naar muziek. Daarna gaat hij met de bus naar het hotel, want zijn familie komt op bezoek.',
    vocab: [
      { nl: 'student', en: 'student', ar: 'Sounds like stew-DENT (u = French "u")', article: 'de' },
      { nl: 'park', en: 'park', ar: 'Sounds like PARK', article: 'het' },
      { nl: 'test', en: 'test', ar: 'Sounds like TEST', article: 'de' },
      { nl: 'universiteit', en: 'university', ar: 'Sounds like oo-nee-ver-see-TAYT', article: 'de' },
      { nl: 'familie', en: 'family', ar: 'Sounds like fah-MEE-lee', article: 'de' },
    ],
    gistQuestion: { question: 'Waar woont Sam?', answer: 'Hij woont naast het park en de bank.' },
    checks: [{ before: 'Zijn familie komt', after: 'bezoek.', options: ['op', 'in', 'naar'], answer: 'op' }],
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
    minimalPairs: MINIMAL_PAIRS.slice(4, 8),
  },
  writing: {
    surgery: { translation: 'The family drinks coffee in the hotel.', brokenTokens: ['koffie', 'De', 'in', 'het', 'drinkt', 'familie', 'hotel.'], correctOrder: ['De', 'familie', 'drinkt', 'koffie', 'in', 'het', 'hotel.'], hint: 'Subject, verb, rest.' },
    translations: [
      { promptEn: 'The student studies at the university.', promptAr: 'The student is studying at the university.', answer: 'De student studeert aan de universiteit.' },
      { promptEn: 'We have a test today.', promptAr: 'We have a test today.', answer: 'Wij hebben vandaag een test.', alt: ['We hebben vandaag een test.'] },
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

export const DAY_3_LESSON: LessonDraft = {
  day: 3,
  title: 'Zijn & hebben',
  grammarTags: ['zijn', 'hebben', 'present', 'onregelmatig'],
  concepts: [
    c('TO BE', 'Ik ben, jij bent, hij is', 'Zijn is irregular. Learn the conjugation: ik ben, jij bent, hij is, wij zijn, jullie zijn, u bent.', {
      type: 'formula_pills',
      pills: [
        { label: 'ik', color: 'blue' },
        { label: 'ben', color: 'emerald' },
      ],
      example: 'Ik ben moe. Jij bent blij. Hij is thuis. Wij zijn hier.',
      exampleEn: 'I am tired. You are happy. He is home. We are here.',
    }, { check: chk('Welke vorm hoort bij "wij"?', ['ben', 'bent', 'zijn'], 2) }),
    c('TO HAVE', 'Ik heb, jij hebt, hij heeft', 'Hebben is also irregular: ik heb, jij hebt, hij heeft, wij hebben, jullie hebben, u heeft.', {
      type: 'formula_pills',
      pills: [
        { label: 'ik', color: 'blue' },
        { label: 'heb', color: 'emerald' },
      ],
      example: 'Ik heb een fiets. Jij hebt tijd. Zij heeft koffie. Wij hebben les.',
      exampleEn: 'I have a bike. You have time. She has coffee. We have class.',
    }, { check: chk('Welke vorm hoort bij "hij"?', ['heb', 'hebt', 'heeft'], 2) }),
    c('CONTRAST', 'Common mistakes', 'The forms of zijn and haben look alike. Look closely at the subject before choosing the verb.', {
      type: 'contrast_card',
      rows: [
        { wrong: 'Ik is blij.', right: 'Ik ben blij.' },
        { wrong: 'Hij heb een hond.', right: 'Hij heeft een hond.' },
        { wrong: 'Wij bent thuis.', right: 'Wij zijn thuis.' },
      ],
    }, { check: chk('Wat is goed?', ['Zij heeft een boek.', 'Zij hebt een boek.'], 0) }),
    c('WORD ORDER', 'Vandaag ben ik thuis', 'Is the time expression at the front? Then it inverts: the verb stays in position 2 and the subject goes behind it.', {
      type: 'animated_swap_sentence',
      baseTokens: [
        tok(1, 'Ik', { slot: 1, role: 'subject' }),
        tok(2, 'ben', { slot: 2, role: 'verb_v2', color: 'emerald', locked: true }),
        tok(3, 'vandaag', { slot: 3, role: 'time', color: 'sky' }),
        tok(4, 'thuis.', { slot: 4 }),
      ],
      invertedOrder: ['3', '2', '1', '4'],
      baseLabel: 'Normal',
      invertedLabel: 'Today first!',
    }, { check: chk('Welke zin is goed?', ['Vandaag ben ik thuis.', 'Vandaag ik ben thuis.'], 0) }),
  ],
  reading: {
    title: 'Een berichtje van Omar',
    text: 'Hoi Lisa, Ik ben Omar en ik ben nieuw in de klas. Ik heb een vraag: is de les morgen vroeg? Ik ben nog moe, want ik kom uit Caïro. Mijn broer is hier ook student. Wij hebben een klein huis, maar het is heel gezellig. Tot morgen! Omar',
    vocab: [
      { nl: 'nieuw', en: 'new', ar: 'Sounds like NEEW (ieuw = "ee" + "oo", lips round)' },
      { nl: 'vraag', en: 'question', ar: 'Sounds like VRAKH (g = throaty "kh")', article: 'de' },
      { nl: 'moe', en: 'tired', ar: 'Sounds like MOO (oe = "oo" in "boot")' },
      { nl: 'gezellig', en: 'cosy, nice', ar: 'Sounds like khuh-ZEL-lukh (g = throaty "kh")' },
    ],
    gistQuestion: { question: 'Wat vraagt Omar?', answer: 'Ik heb een vraag: is de les morgen vroeg?' },
    checks: [{ before: 'Wij hebben een klein huis,', after: 'het is heel gezellig.', options: ['maar', 'en', 'omdat'], answer: 'maar' }],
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
    minimalPairs: MINIMAL_PAIRS.slice(0, 3),
  },
  writing: {
    surgery: { translation: 'We have no class today.', brokenTokens: ['geen', 'Wij', 'vandaag', 'les.', 'hebben'], correctOrder: ['Wij', 'hebben', 'vandaag', 'geen', 'les.'], hint: 'Verb in position 2, "geen" before the noun.' },
    translations: [
      { promptEn: 'I am tired, but I am happy.', promptAr: 'I\'m tired, but happy.', answer: 'Ik ben moe, maar ik ben blij.' },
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
      { scenarioEn: 'Say you are tired but happy.', scenarioAr: 'Say that you\'re tired but happy.', cueNl: 'Ik ben moe, maar ...', sampleAnswer: 'Ik ben moe, maar ik ben blij.', keywords: ['ben', 'moe'] },
    ],
  },
};

export const DAY_4_LESSON: LessonDraft = {
  day: 4,
  title: 'Ik, jij, wij: voornaamwoorden & -t',
  grammarTags: ['pronouns', 'present', 'inversie', 'dt'],
  concepts: [
    c('PRONOUNS', 'jij = je, wij = we, zij = ze', 'Short and long forms mean the same thing. Use the short form in spoken language: Ik woon, jij woont / je woont.', {
      type: 'contrast_card',
      rows: [
        { wrong: 'Wij is thuis.', right: 'Wij zijn thuis. (wij = we)' },
        { wrong: 'Zij hebt honger.', right: 'Zij heeft honger. (zij = ze)' },
        { wrong: 'Jij is moe.', right: 'Jij bent moe. (jij = je)' },
      ],
    }, { check: chk('Welke twee woorden betekenen hetzelfde?', ['jij = je', 'jij = zij', 'wij = ik'], 0) }),
    c('PRESENT', 'Stem + t + en', 'The present tense: ik woon (stem), jij/hij woont (stem + t), wij/jullie wonen (stam + en).', {
      type: 'formula_pills',
      pills: [
        { label: 'stam', color: 'blue' },
        { label: '+ t (jij, hij)', color: 'emerald' },
        { label: '+ en (wij)', color: 'purple' },
      ],
      example: 'Ik woon. Jij woont. Hij woont. Wij wonen.',
      exampleEn: 'I live. You live. He lives. We live.',
    }, { check: chk('Wat hoort bij "wij"?', ['woont', 'wonen', 'woon'], 1) }),
    c('INVERSION', 'In Rotterdam woon ik', 'Do you put the place or time first? Then the subject comes after the verb: In Rotterdam woon ik.', {
      type: 'animated_swap_sentence',
      baseTokens: [
        tok(1, 'Ik', { slot: 1, role: 'subject' }),
        tok(2, 'woon', { slot: 2, role: 'verb_v2', color: 'emerald', locked: true }),
        tok(3, 'in Rotterdam.', { slot: 3, role: 'place', color: 'sky' }),
      ],
      invertedOrder: ['3', '2', '1'],
      baseLabel: 'Normal',
      invertedLabel: 'Place first!',
    }, { check: chk('Welke zin is goed?', ['In Rotterdam woon ik.', 'In Rotterdam ik woon.'], 0) }),
    c('THE -T-RULE', 'No -t with inversion', 'Is jij directly behind the verb? Then no -t: Jij werkt → Werk jij? For hij and zij always -t: Hij werkt.', {
      type: 'contrast_card',
      rows: [
        { wrong: 'Werkt jij vandaag?', right: 'Werk jij vandaag? (geen -t)' },
        { wrong: 'Hij werk hier.', right: 'Hij werkt hier.' },
        { wrong: 'Wij werkt hier.', right: 'Wij werken hier.' },
      ],
    }, { check: chk('Wat is goed?', ['Werk jij vandaag?', 'Werkt jij vandaag?'], 0) }),
  ],
  reading: {
    title: 'Nieuwe buren',
    text: 'Hoi! Wij zijn Tom en Emma. Wij wonen sinds maandag in deze straat. Tom werkt in een winkel en Emma werkt op een school. In het weekend koken wij graag voor vrienden. Woon jij ook in deze buurt? Kom je zaterdag gezellig langs? Wij hebben altijd koffie!',
    vocab: [
      { nl: 'buren', en: 'neighbours', ar: 'Sounds like BEW-run (u = French "u")' },
      { nl: 'sinds', en: 'since', ar: 'Sounds like SINDS' },
      { nl: 'buurt', en: 'neighbourhood', ar: 'Sounds like BEWRT (uu = French "u")', article: 'de' },
      { nl: 'langs', en: 'by, past', ar: 'Sounds like LAHNGS' },
    ],
    gistQuestion: { question: 'Wat vragen Tom en Emma?', answer: 'Woon jij ook in deze buurt?' },
    checks: [{ before: 'Kom je zaterdag gezellig', after: '?', options: ['langs', 'naar', 'op'], answer: 'langs' }],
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
    minimalPairs: MINIMAL_PAIRS.slice(1, 5),
  },
  writing: {
    surgery: { translation: 'Do you live in Utrecht?', brokenTokens: ['jij', 'Utrecht?', 'Woon', 'in'], correctOrder: ['Woon', 'jij', 'in', 'Utrecht?'], hint: 'Verb first, no -t with jij.' },
    translations: [
      { promptEn: 'Do you work or study?', promptAr: 'Do you work or study?', answer: 'Werk je of studeer je?', alt: ['Werk jij of studeer jij?'] },
      { promptEn: 'We live in Rotterdam.', promptAr: 'We live in Rotterdam.', answer: 'Wij wonen in Rotterdam.', alt: ['We wonen in Rotterdam.'] },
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

export const DAY_5_LESSON: LessonDraft = {
  day: 5,
  title: 'De -t-regel',
  grammarTags: ['present', 'dt', 'stam', 'inversie'],
  concepts: [
    c('THE -T-RULE', 'Stem + t for jij, hij, zij', 'For jij, hij and zij, a -t is added after the stem: hij werkt, zij woont, jij leert. For ik and wij not.', {
      type: 'formula_pills',
      pills: [
        { label: 'stam', color: 'blue' },
        { label: '+ t', color: 'emerald' },
      ],
      example: 'Hij werkt. Jij werkt. Zij werkt. Wij werken.',
      exampleEn: 'He works. You work. She works. We work.',
    }, { check: chk('Welke vorm is goed?', ['Hij werkt vandaag.', 'Hij werk vandaag.'], 0) }),
    c('STEM ON T/D', 'Hij wacht, hij vindt', 'Does the stem already end in -t? Then no extra t is added: wachten → hij wacht. Does the stem end in -d? Then yes: vinden → hij vindt.', {
      type: 'contrast_card',
      rows: [
        { wrong: 'Hij wachtt.', right: 'Hij wacht. (stam eindigt al op t)' },
        { wrong: 'Jij vind.', right: 'Jij vindt. (stam + t)' },
        { wrong: 'Zij werk.', right: 'Zij werkt.' },
      ],
    }, { check: chk('Wat is goed?', ['Hij wacht hier.', 'Hij wachtt hier.'], 0) }),
    c('IN THE SENTENCE', 'Zij werkt elke dag in het café', 'Look at the subject and choose the correct form. Also pay attention to the word order: verb in position 2, then time, then place.', {
      type: 'token_sentence',
      tokens: [
        tok(1, 'Zij'),
        tok(2, 'werkt', { color: 'emerald', role: 'verb' }),
        tok(3, 'elke', { color: 'sky' }),
        tok(4, 'dag', { color: 'sky' }),
        tok(5, 'in'),
        tok(6, 'het', { color: 'orange' }),
        tok(7, 'café.'),
      ],
      translation: 'She works every day in the café.',
    }, { check: chk('Welke vorm hoort bij "hij"?', ['werk', 'werkt', 'werken'], 1) }),
    c('INVERSION', 'Jij werkt → Werk jij?', 'Is jij directly behind the verb? Then the verb loses the -t: Jij werkt. → Werk jij? For hij and zij the -t always remains.', {
      type: 'contrast_card',
      rows: [
        { wrong: 'Werkt jij hier?', right: 'Werk jij hier? (geen -t)' },
        { wrong: 'Hij werk.', right: 'Hij werkt.' },
        { wrong: 'Wij werk.', right: 'Wij werken.' },
      ],
    }, { check: chk('Wat is goed?', ['Werk jij hier?', 'Werkt jij hier?'], 0) }),
  ],
  reading: {
    title: 'Een drukke dag',
    text: 'Mijn zus werkt in een ziekenhuis. Zij begint elke dag om zeven uur en zij wacht nooit lang op de bus. Vandaag vindt zij een brief op tafel. Er staat: jij werkt te hard, neem vrijdag vrij. Mijn zus lacht en belt haar baas. Zij vraagt of dat echt mag.',
    vocab: [
      { nl: 'ziekenhuis', en: 'hospital', ar: 'Sounds like ZEE-kun-hoice (ui = "ow" in "how", lips round)', article: 'het' },
      { nl: 'wacht', en: 'waits', ar: 'Sounds like VAKHT (ch = throaty "kh")' },
      { nl: 'brief', en: 'letter', ar: 'Sounds like BREEF', article: 'de' },
      { nl: 'vrij', en: 'free / off', ar: 'Sounds like FRAY (v = sounds like "f", ij = "ay" in "say")' },
    ],
    gistQuestion: { question: 'Wat staat er in de brief?', answer: 'Er staat: jij werkt te hard, neem vrijdag vrij.' },
    checks: [{ before: 'Zij wacht nooit lang', after: 'de bus.', options: ['op', 'aan', 'in'], answer: 'op' }],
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
    minimalPairs: MINIMAL_PAIRS.slice(2, 6),
  },
  writing: {
    surgery: { translation: 'She works in the hospital.', brokenTokens: ['het', 'Zij', 'ziekenhuis.', 'in', 'werkt'], correctOrder: ['Zij', 'werkt', 'in', 'het', 'ziekenhuis.'], hint: 'Subject + works + place.' },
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

/** Authored lessons share the phase-1 boss for the speaking stage. */
function withBoss(l: LessonDraft): LessonAst {
  return { ...l, speaking: { ...l.speaking, boss: bossForDay(l.day) } };
}

export const AUTHORED_LESSONS: Record<number, LessonAst> = {
  1: withBoss(DAY_1_LESSON),
  2: withBoss(DAY_2_LESSON),
  3: withBoss(DAY_3_LESSON),
  4: withBoss(DAY_4_LESSON),
  5: withBoss(DAY_5_LESSON),
};
