// Offline content kits A: questions, de/het, numbers & time, V2, niet/geen, modals.
import { c, chk, tok, type Kit } from './kitTypes';

export const KIT_QUESTIONS: Kit = {
  concepts: [
    c(
      'QUESTION WORDS',
      'The question magnet',
      'Put the question word first and the verb immediately after. The subject comes after the verb.',
      {
        type: 'token_sentence',
        tokens: [tok(1, 'Waar', { color: 'rose', role: 'question' }), tok(2, 'woon', { color: 'emerald', role: 'verb_v2' }), tok(3, 'jij?', { role: 'subject' })],
        arcs: [{ from: 0, to: 2, label: 'question word ↔ verb' }],
        translation: 'Where do you live?',
      },
      { ruleArHint: 'Question word first, then the verb immediately, then the subject.', check: chk('Welke vraag is goed?', ['Waar jij woont?', 'Waar woon jij?', 'Waar wonen jij?'], 1, 'With jij directly after the verb: no -t.') },
    ),
    c(
      'YES/NO QUESTIONS',
      'First word = question',
      'Put the verb first for a yes/no question. With jij, the verb loses the -t: Woon jij hier?',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Verb', color: 'emerald' },
          { label: 'Subject', color: 'blue' },
          { label: 'Rest?', color: 'plain' },
        ],
        example: 'Woon jij in Utrecht?',
        exampleEn: 'Do you live in Utrecht?',
      },
      { check: chk('Welke ja/nee-vraag is correct?', ['Werkt jij vandaag?', 'Werk jij vandaag?', 'Jij werkt vandaag?'], 1) },
    ),
  ],
  reading: {
    title: 'Een appje van Lisa',
    text: 'Hoi Sam! Hoe gaat het? Ik woon nu in Utrecht. Mijn huis is klein, maar het is heel gezellig. Kom je zaterdag op bezoek? Wat neem je mee? Laat snel iets weten! Groetjes, Lisa',
    vocab: [
      { nl: 'gezellig', en: 'cosy, nice', ar: 'Sounds like khuh-ZEL-lukh (g = throaty "kh")' },
      { nl: 'op bezoek', en: 'on a visit', ar: 'Sounds like op buh-ZOUK (oe = "oo" in "boot")' },
      { nl: 'meenemen', en: 'to bring along', ar: 'Sounds like MAY-nay-muhn' },
    ],
    gistQuestion: { question: 'Wat wil Lisa dat Sam doet?', answer: 'Kom je zaterdag op bezoek?' },
    checks: [{ before: 'Mijn huis is klein,', after: 'het is heel gezellig.', options: ['maar', 'omdat', 'want'], answer: 'maar' }],
  },
  listening: {
    title: 'Op straat',
    script: [
      { speaker: 'A', text: 'Hallo mevrouw, mag ik u iets vragen?', translation: 'Hello madam, may I ask you something?' },
      { speaker: 'B', text: 'Ja hoor, wat wilt u weten?', translation: 'Yes of course, what do you want to know?' },
      { speaker: 'A', text: 'Waar is het station, alstublieft?', translation: 'Where is the station, please?' },
      { speaker: 'B', text: 'Gaat u hier linksaf en dan rechtdoor.', translation: 'Go left here and then straight on.' },
    ],
    gistQuestion: { question: 'Wat vraagt de man?', options: ['Waar het station is', 'Hoe laat het is', 'Waar de winkel is'], answerIndex: 0 },
    dictation: { audioText: 'Waar is het station?', hint: 'Ask for the station.', translation: 'Where is the station?' },
  },
  writing: {
    surgery: { translation: 'Where do you live?', brokenTokens: ['woon', 'Waar', 'jij?'], correctOrder: ['Waar', 'woon', 'jij?'], hint: 'Question word first, then the verb.' },
    translations: [
      { promptEn: 'What is your name?', promptAr: 'what is your name?', answer: 'Hoe heet je?', alt: ['Hoe heet jij?', 'Wat is je naam?'] },
      { promptEn: 'Excuse me, where is the station?', promptAr: 'excuse me, where is the station?', answer: 'Pardon, waar is het station?', alt: ['Sorry, waar is het station?'] },
    ],
    freeWrite: {
      promptEn: 'Write 2 questions to a new neighbour: ask their name and where they live.',
      promptAr: 'write two questions for a new neighbor: their name and where they live.',
      minSentences: 2,
      sample: 'Hoe heet je? Waar woon je?',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Waar woon jij?', translation: 'Where do you live?' },
      { text: 'Hoe heet je?', translation: 'What is your name?' },
      { text: 'Mag ik u iets vragen?', translation: 'May I ask you something?' },
    ],
    recall: [
      { scenarioEn: 'You meet a new neighbour. Ask where they live.', scenarioAr: 'you met a new neighbor. ask them where they live.', cueNl: 'Waar ...?', sampleAnswer: 'Waar woon je?', keywords: ['waar', 'woon'] },
      { scenarioEn: 'Ask politely where the station is.', scenarioAr: 'ask politely where the station is.', cueNl: 'Pardon, waar ...?', sampleAnswer: 'Pardon, waar is het station?', keywords: ['waar', 'station'] },
    ],
  },
};

export const KIT_DE_HET: Kit = {
  concepts: [
    c(
      'DE OR HET',
      'The de/het trick: -je = het',
      'Diminutives ending in -je are always het-words: het huisje, het broodje. Plurals are always de: het huis → de huizen.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'de meisje', right: 'het meisje' },
          { wrong: 'het huizen', right: 'de huizen' },
          { wrong: 'de broodje', right: 'het broodje' },
        ],
      },
      { check: chk('Welk lidwoord hoort bij "kindje"?', ['de', 'het'], 1) },
    ),
    c(
      'ARTICLES',
      'Always learn de or het together',
      'Memorize the article as part of the word: de tafel, het raam. Use the dictionary if in doubt.',
      {
        type: 'token_sentence',
        tokens: [tok(1, 'De', { color: 'blue', en: 'the (de-word)' }), tok(2, 'man', { en: 'the man' }), tok(3, 'leest', { color: 'emerald', en: 'reads' }), tok(4, 'het', { color: 'orange', en: 'the (het-word)' }), tok(5, 'boek.', { en: 'the book' })],
        translation: 'The man reads the book.',
      },
      { check: chk('Wat is goed?', ['de boek', 'het boek'], 1) },
    ),
  ],
  reading: {
    title: 'In het nieuwe huis',
    text: 'Dit is ons huis. De woonkamer is groot en het raam is heel breed. In de keuken staat een tafel met vier stoelen. Het kindje speelt met de kat op de vloer. Boven is het bed en daar ligt het boek van mama. Wat is jullie huis mooi!',
    vocab: [
      { nl: 'woonkamer', en: 'living room', ar: 'Sounds like VOHN-kah-mur', article: 'de' },
      { nl: 'breed', en: 'wide', ar: 'Sounds like BRAYT' },
      { nl: 'vloer', en: 'floor', ar: 'Sounds like VLOOR (oe = "oo" in "boot")', article: 'de' },
      { nl: 'boven', en: 'upstairs', ar: 'Sounds like BOH-vun' },
    ],
    gistQuestion: { question: 'Waar speelt het kindje?', answer: 'Het kindje speelt met de kat op de vloer.' },
    checks: [{ before: 'In de keuken staat een tafel', after: 'vier stoelen.', options: ['met', 'op', 'naar'], answer: 'met' }],
  },
  listening: {
    title: 'Bij de bakker',
    script: [
      { speaker: 'A', text: 'Goedemorgen! Wat mag het zijn?', translation: 'Good morning! What can I get you?' },
      { speaker: 'B', text: 'Ik wil graag een broodje en een kopje koffie.', translation: 'I would like a sandwich and a cup of coffee.' },
      { speaker: 'A', text: 'Een broodje en koffie. Nog iets?', translation: 'A sandwich and coffee. Anything else?' },
      { speaker: 'B', text: 'Nee, dank u. Wat kost het?', translation: 'No, thank you. What does it cost?' },
      { speaker: 'A', text: 'Dat is vijf euro, alstublieft.', translation: 'That is five euros, please.' },
    ],
    gistQuestion: { question: 'Wat bestelt de klant?', options: ['Een broodje en koffie', 'Een boek en thee', 'Een taart en melk'], answerIndex: 0 },
    dictation: { audioText: 'Ik wil graag een broodje.', hint: 'Order a sandwich.', translation: 'I would like a sandwich.' },
  },
  writing: {
    surgery: { translation: 'The book is on the table.', brokenTokens: ['ligt', 'op', 'Het', 'de', 'tafel.', 'boek'], correctOrder: ['Het', 'boek', 'ligt', 'op', 'de', 'tafel.'], hint: 'Subject, verb, place.' },
    translations: [
      { promptEn: 'The house is small, but the living room is big.', promptAr: 'the house is small, but the living room is big.', answer: 'Het huis is klein, maar de woonkamer is groot.' },
      { promptEn: 'The girl has a cat.', promptAr: 'the girl has a cat.', answer: 'Het meisje heeft een kat.' },
    ],
    freeWrite: {
      promptEn: 'Describe your room in 2 sentences. Use at least one de-word and one het-word.',
      promptAr: 'describe your room in two sentences. use the word de and the word het.',
      minSentences: 2,
      sample: 'Mijn kamer is klein. Het bed staat bij het raam en de stoel staat bij de tafel.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Mag ik een kopje koffie?', translation: 'May I have a cup of coffee?' },
      { text: 'Het broodje is heel lekker.', translation: 'The sandwich is very tasty.' },
      { text: 'De sleutel ligt op de tafel.', translation: 'The key is on the table.' },
    ],
    recall: [
      { scenarioEn: 'Order a coffee in a café.', scenarioAr: 'order a coffee at a cafe.', cueNl: 'Mag ik ...?', sampleAnswer: 'Mag ik een kopje koffie, alstublieft?', keywords: ['mag', 'koffie'] },
      { scenarioEn: 'Say that the book is on the table.', scenarioAr: 'say that the book is on the table.', cueNl: 'Het boek ...', sampleAnswer: 'Het boek ligt op de tafel.', keywords: ['boek', 'tafel'] },
    ],
  },
};

export const KIT_NUMBERS_TIME: Kit = {
  concepts: [
    c(
      'NUMBERS',
      'Counting from 1 to 10',
      'Learn numbers in pairs: een-twee, drie-vier, vijf-zes, zeven-acht, negen-tien. This helps you remember them faster.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'een', color: 'blue' },
          { label: 'twee', color: 'sky' },
          { label: 'drie', color: 'emerald' },
          { label: 'vier', color: 'teal' },
          { label: 'vijf', color: 'purple' },
        ],
        example: 'Ik heb twee broers en drie zussen.',
        exampleEn: 'I have two brothers and three sisters.',
      },
      { check: chk('Welk getal is "acht"?', ['6', '8', '18'], 1) },
    ),
    c(
      'THE CLOCK',
      'Half = thirty minutes before the hour',
      'Note: "half drie" means 2:30, not 3:30! "Kwart over drie" is 3:15 and "kwart voor drie" is 2:45.',
      {
        type: 'token_sentence',
        tokens: [tok(1, 'Het', { color: 'orange' }), tok(2, 'is', { color: 'emerald' }), tok(3, 'kwart', { color: 'teal' }), tok(4, 'over'), tok(5, 'drie.', { color: 'rose' })],
        translation: 'It is a quarter past three.',
      },
      { check: chk('Hoe zeg je 14:30 in het Nederlands?', ['Het is half drie.', 'Het is half vier.', 'Het is twee uur.'], 0, 'Half drie = 30 minutes before three o\'clock.') },
    ),
  ],
  reading: {
    title: 'De NS-app: vertraging',
    text: 'Beste reiziger, de trein van 8:15 naar Utrecht vertrekt vandaag vijf minuten later. De trein komt om 8:20 aan op spoor 5. Een kaartje kost tien euro. U kunt betalen met de pinpas of contant. Heeft u vragen? Bel dan het station.',
    vocab: [
      { nl: 'reiziger', en: 'traveller', ar: 'Sounds like RAY-zi-khur (ei = "ay" in "say", g = throaty "kh")', article: 'de' },
      { nl: 'spoor', en: 'platform / track', ar: 'Sounds like SPOOR', article: 'het' },
      { nl: 'kaartje', en: 'ticket', ar: 'Sounds like KAHRT-yuh', article: 'het' },
      { nl: 'contant', en: 'in cash', ar: 'Sounds like kohn-TAHNT' },
    ],
    gistQuestion: { question: 'Hoeveel later vertrekt de trein?', answer: 'de trein van 8:15 naar Utrecht vertrekt vandaag vijf minuten later.' },
    checks: [{ before: 'De trein vertrekt vandaag vijf minuten', after: '.', options: ['later', 'vroeger', 'nooit'], answer: 'later' }],
  },
  listening: {
    title: 'Op het station',
    script: [
      { speaker: 'A', text: 'Hoe laat is het nu?', translation: 'What time is it now?' },
      { speaker: 'B', text: 'Het is kwart voor negen.', translation: 'It is a quarter to nine.' },
      { speaker: 'A', text: 'En wanneer gaat de trein?', translation: 'And when does the train leave?' },
      { speaker: 'B', text: 'Om negen uur, van spoor twee.', translation: 'At nine o\'clock, from platform two.' },
    ],
    gistQuestion: { question: 'Hoe laat is het?', options: ['Kwart voor negen', 'Kwart over negen', 'Half negen'], answerIndex: 0 },
    dictation: { audioText: 'Het is kwart voor negen.', hint: 'Remember "kwart voor".', translation: 'It is a quarter to nine.' },
  },
  writing: {
    surgery: { translation: 'I pay the bill tomorrow.', brokenTokens: ['morgen', 'Ik', 'de', 'betaal', 'rekening.'], correctOrder: ['Ik', 'betaal', 'morgen', 'de', 'rekening.'], hint: 'Time comes after the verb.' },
    translations: [
      { promptEn: 'The train leaves at eight o\'clock.', promptAr: 'the train leaves at eight o\'clock.', answer: 'De trein vertrekt om acht uur.', alt: ['De trein gaat om acht uur.'] },
      { promptEn: 'How much does the ticket cost?', promptAr: 'how much is the ticket?', answer: 'Hoeveel kost het kaartje?' },
    ],
    freeWrite: {
      promptEn: 'Write two sentences about your week: use days and times.',
      promptAr: 'write two sentences about your week: use days and times.',
      minSentences: 2,
      sample: 'Op maandag werk ik van negen tot vijf. In het weekend ben ik vrij.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Hoe laat is het?', translation: 'What time is it?' },
      { text: 'De trein vertrekt om acht uur.', translation: 'The train leaves at eight o\'clock.' },
      { text: 'Het kost tien euro.', translation: 'It costs ten euros.' },
    ],
    recall: [
      { scenarioEn: 'Ask what time it is.', scenarioAr: 'ask for the time.', cueNl: 'Hoe laat ...?', sampleAnswer: 'Hoe laat is het?', keywords: ['hoe', 'laat'] },
      { scenarioEn: 'Buy a ticket to Amsterdam.', scenarioAr: 'buy a ticket to Amsterdam.', cueNl: 'Ik wil graag ...', sampleAnswer: 'Ik wil graag een kaartje naar Amsterdam.', keywords: ['kaartje', 'amsterdam'] },
    ],
  },
};

export const KIT_V2: Kit = {
  concepts: [
    c(
      'WORD ORDER',
      'The V2 magnet',
      'The conjugated verb is ALWAYS in second place. Do you put the time first? Then the subject jumps to third place.',
      {
        type: 'animated_swap_sentence',
        baseTokens: [
          tok(1, 'Ik', { slot: 1, role: 'subject' }),
          tok(2, 'drink', { slot: 2, role: 'verb_v2', color: 'emerald', locked: true }),
          tok(3, 'vandaag', { slot: 3, role: 'time', color: 'sky' }),
          tok(4, 'koffie.', { slot: 4, role: 'object' }),
        ],
        invertedOrder: ['3', '2', '1', '4'],
        baseLabel: 'Normal: subject first',
        invertedLabel: 'Time first? Then it flips!',
      },
      { ruleEnHint: 'Verb stays locked in slot #2 — the subject swaps behind it.', check: chk('Welke zin is goed?', ['Vandaag ik drink koffie.', 'Vandaag drink ik koffie.'], 1) },
    ),
    c(
      'TMP RULE',
      'Time → Manner → Place',
      'Within the sentence, time comes first, then manner, then place. That is how you say: Ik ga morgen met de trein naar Utrecht.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Time', color: 'sky' },
          { label: 'Manner', color: 'purple' },
          { label: 'Place', color: 'rose' },
        ],
        example: 'Ik ga morgen met de trein naar Utrecht.',
        exampleEn: 'Tomorrow I go to Utrecht by train.',
      },
      { check: chk('Wat is de juiste volgorde?', ['Ik ga naar Utrecht morgen met de bus.', 'Ik ga morgen met de bus naar Utrecht.', 'Ik ga met de bus morgen naar Utrecht.'], 1) },
    ),
  ],
  reading: {
    title: 'Maandagochtend',
    text: 'Meestal fiets ik naar mijn werk. Maar vandaag regent het hard, dus neem ik de bus. Vaak ben ik om acht uur op kantoor. Soms drink ik daar eerst een koffie. Daarna begin ik meteen met mijn mail. Vanavond ga ik lekker vroeg naar bed.',
    vocab: [
      { nl: 'meestal', en: 'usually', ar: 'Sounds like MAY-stahl' },
      { nl: 'regenen', en: 'to rain', ar: 'Sounds like RAY-khu-nuh (g = throaty "kh")' },
      { nl: 'meteen', en: 'immediately', ar: 'Sounds like muh-TAYN' },
      { nl: 'vroeg', en: 'early', ar: 'Sounds like VROOKH (g = throaty "kh")' },
    ],
    gistQuestion: { question: 'Waarom neemt de schrijver vandaag de bus?', answer: 'Maar vandaag regent het hard, dus neem ik de bus.' },
    checks: [{ before: 'Vandaag regent het hard,', after: 'neem ik de bus.', options: ['en', 'dus', 'maar'], answer: 'dus' }],
  },
  listening: {
    title: 'In het café',
    script: [
      { speaker: 'A', text: 'Wat wil je drinken?', translation: 'What would you like to drink?' },
      { speaker: 'B', text: 'Ik wil graag thee, alsjeblieft.', translation: 'I would like tea, please.' },
      { speaker: 'A', text: 'En wil je ook iets eten?', translation: 'And would you also like something to eat?' },
      { speaker: 'B', text: 'Ja, graag een stuk appeltaart.', translation: 'Yes, a piece of apple pie, please.' },
    ],
    gistQuestion: { question: 'Wat bestelt de klant?', options: ['Thee en appeltaart', 'Koffie en brood', 'Water en soep'], answerIndex: 0 },
    dictation: { audioText: 'Ik wil graag thee.', hint: 'Order tea.', translation: 'I would like tea.' },
  },
  writing: {
    surgery: { translation: 'Tonight I drink tea.', brokenTokens: ['ik', 'Vanavond', 'thee.', 'drink'], correctOrder: ['Vanavond', 'drink', 'ik', 'thee.'], hint: 'Time first, then verb, then subject.' },
    translations: [
      { promptEn: 'Tomorrow I go to Utrecht by train.', promptAr: 'Tomorrow I\'m going to Utrecht by train.', answer: 'Morgen ga ik met de trein naar Utrecht.' },
      { promptEn: 'Often I drink coffee in the morning.', promptAr: 'Often I drink coffee in the morning.', answer: 'Vaak drink ik koffie in de ochtend.', alt: ['Vaak drink ik \'s ochtends koffie.'] },
    ],
    freeWrite: {
      promptEn: 'Describe your day in 2-3 sentences. Start one sentence with a time word.',
      promptAr: 'Describe your day in 2-3 sentences. Start one sentence with a time word.',
      minSentences: 2,
      sample: 'Eerst drink ik koffie. Daarna ga ik met de fiets naar mijn werk. Vanavond kook ik met mijn vriend.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Vandaag drink ik thee.', translation: 'Today I drink tea.' },
      { text: 'Morgen ga ik naar Utrecht.', translation: 'Tomorrow I am going to Utrecht.' },
      { text: 'Vaak ben ik om acht uur op kantoor.', translation: 'Often I am at the office at eight.' },
    ],
    recall: [
      { scenarioEn: 'Say when you drink coffee (start with Vaak).', scenarioAr: 'Say when you drink coffee (start with Vaak).', cueNl: 'Vaak ...', sampleAnswer: 'Vaak drink ik koffie in de ochtend.', keywords: ['vaak', 'koffie'] },
      { scenarioEn: 'Say you go to Utrecht tomorrow by train.', scenarioAr: 'Say you are going to Utrecht tomorrow by train.', cueNl: 'Morgen ...', sampleAnswer: 'Morgen ga ik met de trein naar Utrecht.', keywords: ['morgen', 'trein', 'utrecht'] },
    ],
  },
};

export const KIT_NIET_GEEN: Kit = {
  concepts: [
    c(
      'NIET OR GEEN',
      'Geen with a noun',
      'Geen precedes a noun without an article: geen fiets, geen geld. Niet is used with everything else.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik heb niet een fiets.', right: 'Ik heb geen fiets.' },
          { wrong: 'Hij werkt geen vandaag.', right: 'Hij werkt niet vandaag.' },
          { wrong: 'Ik ben geen moe.', right: 'Ik ben niet moe.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Ik heb geen geld.', 'Ik heb niet geld.'], 0) },
    ),
    c(
      'POSITION OF NIET',
      'Niet not at the front, but at the back',
      '"Niet" usually comes after the verb and before a preposition or place: Ik ga niet naar school.',
      {
        type: 'token_sentence',
        tokens: [tok(1, 'Ik'), tok(2, 'ga', { color: 'emerald' }), tok(3, 'vandaag', { color: 'sky' }), tok(4, 'niet', { color: 'rose' }), tok(5, 'naar'), tok(6, 'mijn'), tok(7, 'werk.')],
        translation: 'I am not going to work today.',
      },
      { check: chk('Wat is goed?', ['Ik begrijp het niet.', 'Ik begrijp niet het.'], 0) },
    ),
  ],
  reading: {
    title: 'Geen zin vandaag',
    text: 'Het is zondag en ik heb geen zin om te werken. Ik ga niet naar de sportschool. Er is geen melk meer in de koelkast, dus drink ik mijn koffie zwart. Mijn vriend belt niet, hij is waarschijnlijk nog moe. Wij doen vandaag helemaal niets. Morgen is er weer tijd genoeg.',
    vocab: [
      { nl: 'zin hebben', en: 'to feel like', ar: 'Sounds like ZIN HEB-buhn' },
      { nl: 'koelkast', en: 'fridge', ar: 'Sounds like KOOL-kahst (oe = "oo" in "boot")', article: 'de' },
      { nl: 'waarschijnlijk', en: 'probably', ar: 'Sounds like vahr-SHYN-lukh (ij = "ay" in "say", ch = throaty "kh")' },
      { nl: 'genoeg', en: 'enough', ar: 'Sounds like khuh-NOOKH (g = throaty "kh", oe = "oo" in "boot")' },
    ],
    gistQuestion: { question: 'Waarom drinkt de schrijver koffie zwart?', answer: 'Er is geen melk meer in de koelkast, dus drink ik mijn koffie zwart.' },
    checks: [{ before: 'Er is geen melk meer in de koelkast,', after: 'drink ik mijn koffie zwart.', options: ['want', 'dus', 'maar'], answer: 'dus' }],
  },
  listening: {
    title: 'In de winkel',
    script: [
      { speaker: 'A', text: 'Heeft u nog brood?', translation: 'Do you still have bread?' },
      { speaker: 'B', text: 'Nee, sorry, we hebben geen brood meer.', translation: 'No, sorry, we have no bread left.' },
      { speaker: 'A', text: 'En kaas?', translation: 'And cheese?' },
      { speaker: 'B', text: 'Kaas hebben we wel, maar niet veel.', translation: 'We do have cheese, but not much.' },
    ],
    gistQuestion: { question: 'Wat heeft de winkel niet meer?', options: ['Brood', 'Kaas', 'Melk'], answerIndex: 0 },
    dictation: { audioText: 'We hebben geen brood meer.', hint: 'Think of geen.', translation: 'We have no bread left.' },
  },
  writing: {
    surgery: { translation: 'I am not going to school today.', brokenTokens: ['niet', 'Ik', 'naar', 'ga', 'vandaag', 'school.'], correctOrder: ['Ik', 'ga', 'vandaag', 'niet', 'naar', 'school.'], hint: 'Niet comes before "naar".' },
    translations: [
      { promptEn: 'I have no money.', promptAr: 'I have no money.', answer: 'Ik heb geen geld.' },
      { promptEn: 'I do not understand it.', promptAr: 'I don\'t understand it.', answer: 'Ik begrijp het niet.' },
    ],
    freeWrite: {
      promptEn: 'Write 2 sentences about what you do NOT do today.',
      promptAr: 'Write two sentences about things you won\'t do today.',
      minSentences: 2,
      sample: 'Vandaag ga ik niet naar mijn werk. Ik eet vandaag geen vlees.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Ik heb geen geld.', translation: 'I have no money.' },
      { text: 'Ik begrijp het niet.', translation: 'I do not understand it.' },
      { text: 'Vandaag ga ik niet naar mijn werk.', translation: 'Today I am not going to work.' },
    ],
    recall: [
      { scenarioEn: 'Say you have no time.', scenarioAr: 'Say you don\'t have time.', cueNl: 'Ik heb geen ...', sampleAnswer: 'Ik heb geen tijd.', keywords: ['geen', 'tijd'] },
      { scenarioEn: 'Say you do not understand.', scenarioAr: 'Say you don\'t understand.', cueNl: 'Ik begrijp ...', sampleAnswer: 'Ik begrijp het niet.', keywords: ['begrijp', 'niet'] },
    ],
  },
};

export const KIT_MODALS: Kit = {
  concepts: [
    c(
      'MODAL VERBS',
      'Modal + infinitive at the end',
      'After kunnen, moeten, willen, mogen, and zullen, the infinitive verb goes to the end: Ik wil naar huis gaan.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Ik', color: 'blue' },
          { label: 'wil', color: 'emerald' },
          { label: 'naar huis', color: 'sky' },
          { label: 'gaan', color: 'purple' },
        ],
        example: 'Ik wil naar huis gaan.',
        exampleEn: 'I want to go home.',
      },
      { check: chk('Welke zin is goed?', ['Ik wil naar huis gaan.', 'Ik wil gaan naar huis.'], 0) },
    ),
    c(
      'FORMS',
      'Irregular modal forms',
      'Ik kan, jij kunt, hij kan, wij kunnen. Ik wil, jij wilt, hij wil, wij willen. Note: hij wil, not hij wilt.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Hij kun goed koken.', right: 'Hij kan goed koken.' },
          { wrong: 'Wij wilt naar huis.', right: 'Wij willen naar huis.' },
          { wrong: 'Ik hoef vandaag niet werken.', right: 'Ik hoef vandaag niet te werken.' },
        ],
      },
      { check: chk('Welke vorm hoort bij "hij"?', ['willen', 'wilt', 'wil'], 2) },
    ),
  ],
  reading: {
    title: 'Mag ik iets vragen?',
    text: 'Op maandag moet ik meestal om zeven uur opstaan, want ik moet om negen uur beginnen. Ik kan niet met de fiets gaan, omdat het hard regent. Daarom wil ik de bus nemen. Maar vandaag mag ik van mijn baas pas om tien uur beginnen. Dat is fijn! Ik hoef vandaag niet zo vroeg op te staan.',
    vocab: [
      { nl: 'opstaan', en: 'to get up', ar: 'Sounds like OP-stahn' },
      { nl: 'beginnen', en: 'to begin', ar: 'Sounds like buh-GIN-un' },
      { nl: 'baas', en: 'boss', ar: 'Sounds like BAHS', article: 'de' },
      { nl: 'hoeven', en: 'to need (with niet)', ar: 'Sounds like HOO-vuhn (oe = "oo" in "boot")' },
    ],
    gistQuestion: { question: 'Waarom wil de schrijver de bus nemen?', answer: 'Ik kan niet met de fiets gaan, omdat het hard regent.' },
    checks: [{ before: 'Ik kan niet met de fiets gaan,', after: 'het hard regent.', options: ['want', 'omdat', 'maar'], answer: 'omdat' }],
  },
  listening: {
    title: 'Bij de dokter',
    script: [
      { speaker: 'A', text: 'Wat kan ik voor u doen?', translation: 'What can I do for you?' },
      { speaker: 'B', text: 'Ik voel me niet goed. Ik denk dat ik koorts heb.', translation: 'I do not feel well. I think I have a fever.' },
      { speaker: 'A', text: 'U moet veel water drinken en u mag niet werken.', translation: 'You must drink a lot of water and you must not work.' },
      { speaker: 'B', text: 'Moet ik medicijnen nemen?', translation: 'Do I have to take medicine?' },
      { speaker: 'A', text: 'Ja, en u hoeft niet bang te zijn.', translation: 'Yes, and you do not need to be afraid.' },
    ],
    gistQuestion: { question: 'Wat moet de patiënt doen?', options: ['Veel water drinken en niet werken', 'Naar het werk gaan', 'Meer koffie drinken'], answerIndex: 0 },
    dictation: { audioText: 'U moet veel water drinken.', hint: 'Advice from the doctor.', translation: 'You must drink a lot of water.' },
  },
  writing: {
    surgery: { translation: 'I do not have to work today.', brokenTokens: ['niet', 'Ik', 'vandaag', 'hoef', 'te', 'werken.'], correctOrder: ['Ik', 'hoef', 'vandaag', 'niet', 'te', 'werken.'], hint: 'hoeven + niet + te + infinitive.' },
    translations: [
      { promptEn: 'I want to go home.', promptAr: 'I want to go home.', answer: 'Ik wil naar huis gaan.' },
      { promptEn: 'You must not smoke here (formal).', promptAr: 'Smoking is not allowed here.', answer: 'U mag hier niet roken.' },
    ],
    freeWrite: {
      promptEn: 'Write 2 sentences: one thing you must do today and one thing you may do.',
      promptAr: 'Write two sentences: something you must do today and something you are allowed to do.',
      minSentences: 2,
      sample: 'Vandaag moet ik mijn huiswerk maken. Daarna mag ik een film kijken.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Ik wil graag naar huis gaan.', translation: 'I would like to go home.' },
      { text: 'Mag ik iets vragen?', translation: 'May I ask something?' },
      { text: 'Ik moet vandaag werken.', translation: 'I have to work today.' },
    ],
    recall: [
      { scenarioEn: 'Ask politely: may I ask something?', scenarioAr: 'Ask politely: May I ask something?', cueNl: 'Mag ik ...?', sampleAnswer: 'Mag ik iets vragen?', keywords: ['mag', 'vragen'] },
      { scenarioEn: 'Say you cannot come tomorrow.', scenarioAr: 'Say you won\'t be able to come tomorrow.', cueNl: 'Ik kan morgen niet ...', sampleAnswer: 'Ik kan morgen niet komen.', keywords: ['kan', 'niet', 'komen'] },
    ],
  },
};
