// Offline content kits B: separable verbs, perfectum, imperfectum, subordinate clauses, adjectives.
import { c, chk, tok, type Kit } from './kitTypes';

export const KIT_SEPARABLE: Kit = {
  concepts: [
    c(
      'SEPARABLE VERBS',
      'Bel ... op: the split arc',
      'Separable verbs split in main clauses: the preposition goes to the end. Ik bel mijn moeder op.',
      {
        type: 'token_sentence',
        tokens: [tok(1, 'Ik'), tok(2, 'bel', { color: 'emerald', role: 'verb_v2' }), tok(3, 'mijn'), tok(4, 'moeder'), tok(5, 'vandaag', { color: 'sky' }), tok(6, 'op.', { color: 'purple', role: 'prefix' })],
        arcs: [{ from: 1, to: 5, label: 'bel ... op' }],
        translation: 'I am calling my mother today.',
      },
      { check: chk('Welke zin is goed?', ['Ik opbel mijn moeder.', 'Ik bel mijn moeder op.'], 1) },
    ),
    c(
      'CLAUSE & INFINITIVE',
      'In the subclause they stick together',
      'After a modal verb or in a subordinate clause, the separable verb stays as one word: Ik moet mijn moeder opbellen.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik moet mijn moeder bellen op.', right: 'Ik moet mijn moeder opbellen.' },
          { wrong: 'Ik heb mijn moeder gebeld op.', right: 'Ik heb mijn moeder opgebeld.' },
          { wrong: 'Omdat ik mijn moeder bel op...', right: 'Omdat ik mijn moeder opbel...' },
        ],
      },
      { check: chk('Wat is goed?', ['Hij komt morgen thuis.', 'Hij thuiskomt morgen.'], 0) },
    ),
  ],
  reading: {
    title: 'Een drukke vrijdag',
    text: 'Vrijdagochtend bel ik eerst mijn baas op. Daarna maak ik mijn kamer af en ruim ik alles op. Om vijf uur moet ik mijn zus ophalen van het station. We eten samen en daarna breng ik haar naar huis. Pas om elf uur kom ik thuis. Morgen wil ik uitslapen!',
    vocab: [
      { nl: 'ophalen', en: 'to pick up', ar: 'Sounds like OP-hah-luhn' },
      { nl: 'opruimen', en: 'to tidy up', ar: 'Sounds like OP-roy-muhn (ui = /œy/, no English equivalent)' },
      { nl: 'uitslapen', en: 'to sleep in', ar: 'Sounds like OYT-slah-puh (ui = /œy/, no English equivalent)' },
      { nl: 'pas', en: 'only (not until)', ar: 'Sounds like PAHS' },
    ],
    gistQuestion: { question: 'Wat moet de schrijver om vijf uur doen?', answer: 'Om vijf uur moet ik mijn zus ophalen van het station.' },
    checks: [{ before: 'Daarna maak ik mijn kamer af', after: 'ruim ik alles op.', options: ['maar', 'en', 'omdat'], answer: 'en' }],
  },
  listening: {
    title: 'Telefoongesprek',
    script: [
      { speaker: 'A', text: 'Hallo, met Sam. Ik bel je even terug.', translation: 'Hello, Sam here. I am calling you back.' },
      { speaker: 'B', text: 'Geen probleem. Kom je vanavond langs?', translation: 'No problem. Are you coming by tonight?' },
      { speaker: 'A', text: 'Ja, ik kom rond acht uur. Zal ik iets meenemen?', translation: 'Yes, I will come around eight. Shall I bring something?' },
      { speaker: 'B', text: 'Nee, dank je. We spreken af om acht uur!', translation: 'No, thanks. We agree on eight o\'clock!' },
    ],
    gistQuestion: { question: 'Hoe laat spreken ze af?', options: ['Om acht uur', 'Om zeven uur', 'Om negen uur'], answerIndex: 0 },
    dictation: { audioText: 'Ik bel je even terug.', hint: 'Use terugbellen (to call back).', translation: 'I will call you back.' },
  },
  writing: {
    surgery: { translation: 'I call my mother tomorrow.', brokenTokens: ['op.', 'Ik', 'mijn', 'bel', 'moeder', 'morgen'], correctOrder: ['Ik', 'bel', 'mijn', 'moeder', 'morgen', 'op.'], hint: 'The preposition "op" goes at the end.' },
    translations: [
      { promptEn: 'I call my mother every day.', promptAr: 'I call my mother every day.', answer: 'Ik bel mijn moeder elke dag op.' },
      { promptEn: 'We are meeting at eight o\'clock.', promptAr: 'We are meeting at eight o\'clock.', answer: 'We spreken om acht uur af.' },
    ],
    freeWrite: {
      promptEn: 'Write 2 sentences with separable verbs: opstaan, opbellen, afspreken or meenemen.',
      promptAr: 'Write two sentences with separable verbs: opstaan, opbellen, afspreken, or meenemen.',
      minSentences: 2,
      sample: 'Ik sta elke dag om zeven uur op. Daarna bel ik mijn vriend op.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Ik bel mijn moeder vandaag op.', translation: 'I am calling my mother today.' },
      { text: 'Kom je vanavond langs?', translation: 'Are you coming by tonight?' },
      { text: 'We spreken om acht uur af.', translation: 'We agree on eight o\'clock.' },
    ],
    recall: [
      { scenarioEn: 'Say you call your friend tonight.', scenarioAr: 'Say that you will call your friend tonight.', cueNl: 'Ik bel mijn vriend ...', sampleAnswer: 'Ik bel mijn vriend vanavond op.', keywords: ['bel', 'op'] },
      { scenarioEn: 'Say you get up at seven o\'clock.', scenarioAr: 'Say that you wake up at seven o\'clock.', cueNl: 'Ik sta om zeven uur ...', sampleAnswer: 'Ik sta om zeven uur op.', keywords: ['sta', 'op'] },
    ],
  },
};

export const KIT_PERFECTUM: Kit = {
  concepts: [
    c(
      'PERFECT TENSE',
      'Hebben + past participle',
      'The perfect tense describes past events that matter now. The past participle goes at the end: Ik heb een boek gekocht.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Ik', color: 'blue' },
          { label: 'heb', color: 'emerald' },
          { label: 'gisteren', color: 'sky' },
          { label: 'een boek', color: 'plain' },
          { label: 'gekocht', color: 'purple' },
        ],
        example: 'Ik heb gisteren een boek gekocht.',
        exampleEn: 'I bought a book yesterday.',
      },
      { check: chk('Wat is goed?', ['Ik heb gisteren gekocht een boek.', 'Ik heb gisteren een boek gekocht.'], 1) },
    ),
    c(
      'HEBBEN OR ZIJN?',
      'Movement and staying → zijn',
      'Most verbs take hebben. Verbs of movement from A to B (gaan, komen, fietsen) and the verbs zijn, blijven and gebeuren take zijn.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik ben gisteren een boek gekocht.', right: 'Ik heb gisteren een boek gekocht.' },
          { wrong: 'Ik heb naar Utrecht gegaan.', right: 'Ik ben naar Utrecht gegaan.' },
          { wrong: 'Hij heeft thuis gebleven.', right: 'Hij is thuis gebleven.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Wij zijn gisteren naar Amsterdam gegaan.', 'Wij hebben gisteren naar Amsterdam gegaan.'], 0) },
    ),
  ],
  reading: {
    title: 'Mijn weekend',
    text: 'Zaterdag ben ik met mijn vriend naar Amsterdam gegaan. We hebben een boottocht gemaakt en veel foto\'s genomen. Daarna hebben we bij een klein restaurant gegeten. Ik heb nog nooit zulke lekkere pannenkoeken gehad! Zondag ben ik thuis gebleven en heb ik een film gekeken. Het was een heerlijk weekend.',
    vocab: [
      { nl: 'boottocht', en: 'boat trip', ar: 'Sounds like BOHT-tokht (ch = throaty "kh")', article: 'de' },
      { nl: 'genomen', en: 'taken', ar: 'Sounds like khuh-NOH-muhn (g = throaty "kh")' },
      { nl: 'pannenkoeken', en: 'pancakes', ar: 'Sounds like PAHN-un-koo-kuhn (oe = "oo" in "boot")' },
      { nl: 'heerlijk', en: 'delicious / lovely', ar: 'Sounds like HAYR-lukh' },
    ],
    gistQuestion: { question: 'Wat hebben ze in Amsterdam gedaan?', answer: 'We hebben een boottocht gemaakt en veel foto\'s genomen.' },
    checks: [{ before: 'Daarna hebben we bij een klein restaurant', after: '.', options: ['gegeten', 'aten', 'eet'], answer: 'gegeten' }],
  },
  listening: {
    title: 'Wat heb je gedaan?',
    script: [
      { speaker: 'A', text: 'Hoi Emma, wat heb je in het weekend gedaan?', translation: 'Hi Emma, what did you do in the weekend?' },
      { speaker: 'B', text: 'Ik ben naar de markt geweest en heb nieuwe schoenen gekocht.', translation: 'I went to the market and bought new shoes.' },
      { speaker: 'A', text: 'Leuk! En ben je nog uit geweest?', translation: 'Nice! And did you go out?' },
      { speaker: 'B', text: 'Ja, ik ben zaterdagavond met Tom naar de film gegaan.', translation: 'Yes, I went to the cinema with Tom on Saturday evening.' },
    ],
    gistQuestion: { question: 'Wat heeft Emma gekocht?', options: ['Nieuwe schoenen', 'Een nieuwe fiets', 'Een boek'], answerIndex: 0 },
    dictation: { audioText: 'Ik heb nieuwe schoenen gekocht.', hint: 'Past participle at the end.', translation: 'I bought new shoes.' },
  },
  writing: {
    surgery: { translation: 'I bought a book yesterday.', brokenTokens: ['heb', 'Ik', 'gekocht.', 'gisteren', 'een', 'boek'], correctOrder: ['Ik', 'heb', 'gisteren', 'een', 'boek', 'gekocht.'], hint: 'Past participle at the end.' },
    translations: [
      { promptEn: 'I have eaten a sandwich.', promptAr: 'I ate a sandwich.', answer: 'Ik heb een boterham gegeten.' },
      { promptEn: 'We went to Amsterdam yesterday.', promptAr: 'We went to Amsterdam yesterday.', answer: 'We zijn gisteren naar Amsterdam gegaan.', alt: ['Wij zijn gisteren naar Amsterdam gegaan.'] },
    ],
    freeWrite: {
      promptEn: 'Write 2-3 sentences about what you did last weekend (perfectum).',
      promptAr: 'Write 2-3 sentences about what you did last weekend (perfectum).',
      minSentences: 2,
      sample: 'Ik ben zaterdag naar de markt gegaan. Daar heb ik fruit gekocht. Zondag heb ik thuis een film gekeken.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Ik heb gisteren een boek gekocht.', translation: 'I bought a book yesterday.' },
      { text: 'We zijn naar Amsterdam gegaan.', translation: 'We went to Amsterdam.' },
      { text: 'Ik heb nieuwe schoenen gekocht.', translation: 'I bought new shoes.' },
    ],
    recall: [
      { scenarioEn: 'Say what you ate yesterday.', scenarioAr: 'Say what you ate yesterday.', cueNl: 'Ik heb gisteren ...', sampleAnswer: 'Ik heb gisteren een boterham gegeten.', keywords: ['heb', 'gegeten'] },
      { scenarioEn: 'Say you went to Amsterdam last weekend.', scenarioAr: 'Say that you went to Amsterdam last week.', cueNl: 'Ik ben ...', sampleAnswer: 'Ik ben vorig weekend naar Amsterdam gegaan.', keywords: ['ben', 'gegaan'] },
    ],
  },
};

export const KIT_IMPERFECTUM: Kit = {
  concepts: [
    c(
      'IMPERFECT',
      'Vroeger woonde ik...',
      'The imperfect tense describes past habits and background. Rule: stem + te/de (ik woonde, hij werkte); plural + ten/den (wij woonden, zij werkten).',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Vroeger', color: 'sky' },
          { label: 'woonde', color: 'emerald' },
          { label: 'ik', color: 'blue' },
          { label: 'in Caïro', color: 'plain' },
        ],
        example: 'Vroeger woonde ik in Caïro.',
        exampleEn: 'I used to live in Cairo.',
      },
      { check: chk('Wat is goed?', ['Vroeger woonde ik in Caïro.', 'Vroeger ik woonde in Caïro.'], 0) },
    ),
    c(
      'STRONG FORMS',
      'was, had, ging, kwam, kon',
      'The most important irregular forms: ik was, ik had, ik ging, ik kwam, ik kon, ik wilde, ik moest, ik zou.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik gingde naar de winkel.', right: 'Ik ging naar de winkel.' },
          { wrong: 'Hij hadt een auto.', right: 'Hij had een auto.' },
          { wrong: 'Wij was moe.', right: 'Wij waren moe.' },
        ],
      },
      { check: chk('Welke zin is goed over één persoon?', ['Zij was moe.', 'Zij waren moe.', 'Zij bent moe.'], 0, 'Zij (she) takes the singular past was; waren is for plural.') },
    ),
  ],
  reading: {
    title: 'Toen ik klein was',
    text: 'Toen ik klein was, woonden we in een dorp bij de zee. Mijn vader werkte op een boot en mijn moeder was lerares. Elke zomer zwommen we in de zee en aten we ijs op het strand. Ik had een hond die Max heette. We hadden niet veel geld, maar we waren gelukkig.',
    vocab: [
      { nl: 'dorp', en: 'village', ar: 'Sounds like DORP', article: 'het' },
      { nl: 'lerares', en: 'female teacher', ar: 'Sounds like luh-rah-RES', article: 'de' },
      { nl: 'heette', en: 'was called', ar: 'Sounds like HAY-tuh' },
      { nl: 'gelukkig', en: 'happy / fortunately', ar: 'Sounds like guh-LUH-kukh (g = throaty "kh")' },
    ],
    gistQuestion: { question: 'Waar werkte de vader?', answer: 'Mijn vader werkte op een boot en mijn moeder was lerares.' },
    checks: [{ before: 'We hadden niet veel geld,', after: 'we waren gelukkig.', options: ['maar', 'omdat', 'dus'], answer: 'maar' }],
  },
  listening: {
    title: 'Vroeger',
    script: [
      { speaker: 'A', text: 'Wat deed je vroeger in de zomer?', translation: 'What did you use to do in the summer?' },
      { speaker: 'B', text: 'Vroeger ging ik altijd naar mijn oma in Friesland.', translation: 'I always used to go to my grandmother in Friesland.' },
      { speaker: 'A', text: 'Wat vond je daar leuk?', translation: 'What did you like there?' },
      { speaker: 'B', text: 'We zwommen elke dag en we aten altijd verse vis.', translation: 'We swam every day and we always ate fresh fish.' },
    ],
    gistQuestion: { question: 'Waar ging de spreker in de zomer naartoe?', options: ['Naar oma in Friesland', 'Naar het strand in Spanje', 'Naar school'], answerIndex: 0 },
    dictation: { audioText: 'We zwommen elke dag.', hint: 'Past tense of zwemmen.', translation: 'We swam every day.' },
  },
  writing: {
    surgery: { translation: 'When I was small, we lived in a village.', brokenTokens: ['in', 'Toen', 'dorp.', 'woonden', 'ik', 'klein', 'was,', 'we', 'een'], correctOrder: ['Toen', 'ik', 'klein', 'was,', 'woonden', 'we', 'in', 'een', 'dorp.'], hint: 'Subordinate clause first: verb at the end.' },
    translations: [
      { promptEn: 'Yesterday I was very tired.', promptAr: 'Yesterday I was very tired.', answer: 'Gisteren was ik heel moe.' },
      { promptEn: 'When I was young, I lived in Cairo.', promptAr: 'When I was young, I lived in Cairo.', answer: 'Toen ik jong was, woonde ik in Caïro.' },
    ],
    freeWrite: {
      promptEn: 'Write 2-3 sentences about your childhood with the imperfectum.',
      promptAr: 'Write 2-3 sentences about your childhood in the past tense (imperfectum).',
      minSentences: 2,
      sample: 'Toen ik klein was, woonde ik in Caïro. Ik speelde veel met mijn broer. We gingen elke zomer naar de zee.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Toen ik klein was, woonde ik in Caïro.', translation: 'When I was small, I lived in Cairo.' },
      { text: 'Mijn vader werkte op een boot.', translation: 'My father worked on a boat.' },
      { text: 'We waren gelukkig.', translation: 'We were happy.' },
    ],
    recall: [
      { scenarioEn: 'Say where you lived when you were small.', scenarioAr: 'Say where you lived when you were young.', cueNl: 'Toen ik klein was, ...', sampleAnswer: 'Toen ik klein was, woonde ik in Caïro.', keywords: ['toen', 'woonde'] },
      { scenarioEn: 'Say you were tired yesterday.', scenarioAr: 'Say that you were tired yesterday.', cueNl: 'Gisteren ...', sampleAnswer: 'Gisteren was ik heel moe.', keywords: ['was', 'moe'] },
    ],
  },
};

export const KIT_BIJZIN: Kit = {
  concepts: [
    c(
      'SUBCLAUSES',
      'Want = SVO, omdat = verb at the end',
      'Want keeps the normal word order: want ik ben ziek. Omdat, dat, and als send the verb to the end: omdat ik ziek ben.',
      {
        type: 'token_sentence',
        tokens: [
          tok(1, 'Ik'),
          tok(2, 'blijf', { color: 'emerald', role: 'verb_v2' }),
          tok(3, 'thuis,', { color: 'plain' }),
          tok(4, 'omdat', { color: 'teal', role: 'conjunction' }),
          tok(5, 'ik', { color: 'rose', role: 'clause' }),
          tok(6, 'ziek', { color: 'rose', role: 'clause' }),
          tok(7, 'ben.', { color: 'emerald', role: 'verb_end' }),
        ],
        arcs: [{ from: 4, to: 6, label: 'subclause: verb at the end' }],
        translation: 'I am staying home because I am sick.',
      },
      { check: chk('Welke zin is goed?', ['Ik blijf thuis, omdat ik ben ziek.', 'Ik blijf thuis, omdat ik ziek ben.'], 1) },
    ),
    c(
      'COMPARE',
      'Same meaning, different spot',
      'Want and omdat mean the same thing, but the word order differs. Pay close attention to the verb\'s position.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik blijf thuis, want ik ziek ben.', right: 'Ik blijf thuis, want ik ben ziek.' },
          { wrong: 'Ik blijf thuis, omdat ik ben ziek.', right: 'Ik blijf thuis, omdat ik ziek ben.' },
          { wrong: 'Hij komt niet, omdat hij is moe.', right: 'Hij komt niet, omdat hij moe is.' },
        ],
      },
      { check: chk('Welk woord past? "Ik kom niet, ___ ik geen tijd heb."', ['want', 'omdat'], 1) },
    ),
  ],
  reading: {
    title: 'Waarom ik van Nederland hou',
    text: 'Ik woon nu twee jaar in Nederland en ik voel me hier thuis. Ik hou van dit land, omdat de mensen direct zijn en omdat alles goed geregeld is. Soms mis ik Egypte, vooral als mijn familie belt. Maar ik weet dat ik hier een goed leven heb. Daarom blijf ik voorlopig in Utrecht.',
    vocab: [
      { nl: 'geregeld', en: 'arranged / organised', ar: 'Sounds like khuh-RAY-khuhlt (g = throaty "kh")' },
      { nl: 'voorlopig', en: 'for now', ar: 'Sounds like VOHR-loh-pukh (g = throaty "kh")' },
      { nl: 'vooral', en: 'especially', ar: 'Sounds like voh-RAHL' },
      { nl: 'direct', en: 'direct', ar: 'Sounds like di-REKT' },
    ],
    gistQuestion: { question: 'Waarom houdt de schrijver van Nederland?', answer: 'Ik hou van dit land, omdat de mensen direct zijn en omdat alles goed geregeld is.' },
    checks: [{ before: 'Ik hou van dit land,', after: 'de mensen direct zijn.', options: ['want', 'omdat', 'dus'], answer: 'omdat' }],
  },
  listening: {
    title: 'Waarom ben je laat?',
    script: [
      { speaker: 'A', text: 'Waarom ben je zo laat?', translation: 'Why are you so late?' },
      { speaker: 'B', text: 'Sorry, ik ben laat omdat de bus niet kwam.', translation: 'Sorry, I am late because the bus did not come.' },
      { speaker: 'A', text: 'Geen probleem. We beginnen als iedereen er is.', translation: 'No problem. We start when everyone is there.' },
      { speaker: 'B', text: 'Ik bel mijn baas even, want hij wacht op mij.', translation: 'I will call my boss, because he is waiting for me.' },
    ],
    gistQuestion: { question: 'Waarom is de spreker laat?', options: ['De bus kwam niet', 'Hij was zijn sleutel kwijt', 'Hij moest bellen'], answerIndex: 0 },
    dictation: { audioText: 'Ik ben laat omdat de bus niet kwam.', hint: 'Omdat + verb at the end.', translation: 'I am late because the bus did not come.' },
  },
  writing: {
    surgery: { translation: 'I am staying home because I am sick.', brokenTokens: ['omdat', 'Ik', 'thuis', 'blijf', 'ziek', 'ik', 'ben.'], correctOrder: ['Ik', 'blijf', 'thuis', 'omdat', 'ik', 'ziek', 'ben.'], hint: 'Omdat sends "ben" to the end.' },
    translations: [
      { promptEn: 'I am staying home because I am sick.', promptAr: 'I\'m staying home because I\'m sick.', answer: 'Ik blijf thuis, omdat ik ziek ben.', alt: ['Ik blijf thuis omdat ik ziek ben.'] },
      { promptEn: 'He is not coming, because he has no time.', promptAr: 'He\'s not coming because he doesn\'t have time.', answer: 'Hij komt niet, omdat hij geen tijd heeft.' },
    ],
    freeWrite: {
      promptEn: 'Write 2 sentences: one with "want" and one with "omdat".',
      promptAr: 'Write two sentences: one with want and one with omdat.',
      minSentences: 2,
      sample: 'Ik leer Nederlands, want ik woon in Utrecht. Ik leer hard, omdat ik in Nederland wil werken.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Ik blijf thuis, omdat ik ziek ben.', translation: 'I am staying home because I am sick.' },
      { text: 'Ik hou van dit land, omdat de mensen direct zijn.', translation: 'I love this country because the people are direct.' },
      { text: 'Hij komt niet, want hij heeft geen tijd.', translation: 'He is not coming, because he has no time.' },
    ],
    recall: [
      { scenarioEn: 'Say why you learn Dutch (use omdat).', scenarioAr: 'Say why you are learning Dutch (use omdat).', cueNl: 'Ik leer Nederlands, omdat ...', sampleAnswer: 'Ik leer Nederlands, omdat ik in Nederland woon.', keywords: ['omdat', 'leer'] },
      { scenarioEn: 'Say you are staying home because you are tired.', scenarioAr: 'Say that you are staying home because you are tired.', cueNl: 'Ik blijf thuis, omdat ...', sampleAnswer: 'Ik blijf thuis, omdat ik moe ben.', keywords: ['omdat', 'moe'] },
    ],
  },
};

export const KIT_ADJECTIVES: Kit = {
  concepts: [
    c(
      'ADJECTIVES',
      'Een groot huis, maar het grote huis',
      'After "een" with het-words: no -e (een groot huis). In all other cases: yes -e (het grote huis, de grote tafel).',
      {
        type: 'formula_pills',
        pills: [
          { label: 'een', color: 'blue' },
          { label: 'groot', color: 'orange' },
          { label: 'huis', color: 'plain' },
        ],
        example: 'een groot huis / het grote huis',
        exampleEn: 'a big house / the big house',
        note: 'This is the only case without -e: een + het-word (een groot huis).',
      },
      { check: chk('Wat is goed?', ['een grote huis', 'een groot huis'], 1) },
    ),
    c(
      'COMPARING',
      'Groter dan, het grootst',
      'Always compare with "dan", never with "als". Short words: -er and -st. Exceptions: goed → beter → best, veel → meer → meest.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Hij is groter als ik.', right: 'Hij is groter dan ik.' },
          { wrong: 'Dit is duurder als dat.', right: 'Dit is duurder dan dat.' },
          { wrong: 'Zij is meer slim dan hij.', right: 'Zij is slimmer dan hij.' },
        ],
      },
      { check: chk('Wat is goed?', ['Amsterdam is groter dan Utrecht.', 'Amsterdam is groter als Utrecht.'], 0) },
    ),
  ],
  reading: {
    title: 'Twee huizen',
    text: 'We hebben twee huizen gezien. Het eerste huis is klein en oud, maar het heeft een grote tuin. Het tweede huis is nieuwer en groter, maar het is ook veel duurder. De kamers zijn lichter en de keuken is moderner. Mijn vriend vindt het eerste huis gezelliger, maar ik vind het tweede huis beter. Wat is jullie keuze?',
    vocab: [
      { nl: 'tuin', en: 'garden', ar: 'Sounds like TWAYN', article: 'de' },
      { nl: 'moderner', en: 'more modern', ar: 'Sounds like moh-DER-nur' },
      { nl: 'keuze', en: 'choice', ar: 'Sounds like KUH-zuh (eu = /øː/, like French "peu", not "tu")', article: 'de' },
      { nl: 'eerste', en: 'first', ar: 'Sounds like AYR-stuh' },
    ],
    gistQuestion: { question: 'Welk huis vindt de schrijver beter?', answer: 'Mijn vriend vindt het eerste huis gezelliger, maar ik vind het tweede huis beter.' },
    checks: [{ before: 'Het tweede huis is nieuwer en groter,', after: 'het is ook veel duurder.', options: ['maar', 'omdat', 'dus'], answer: 'maar' }],
  },
  listening: {
    title: 'In de winkel',
    script: [
      { speaker: 'A', text: 'Hoeveel kost deze jas?', translation: 'How much does this coat cost?' },
      { speaker: 'B', text: 'Deze is duurder: hij kost honderd euro. Die andere is goedkoper.', translation: 'This one is more expensive: it costs a hundred euros. That other one is cheaper.' },
      { speaker: 'A', text: 'Welke is warmer?', translation: 'Which one is warmer?' },
      { speaker: 'B', text: 'Deze dikke jas is het warmst, maar hij is ook het duurst.', translation: 'This thick coat is the warmest, but it is also the most expensive.' },
    ],
    gistQuestion: { question: 'Welke jas is het warmst?', options: ['De dikke jas', 'De goedkope jas', 'De jas van honderd euro'], answerIndex: 0 },
    dictation: { audioText: 'Deze jas is warmer.', hint: 'Comparative of warm.', translation: 'This coat is warmer.' },
  },
  writing: {
    surgery: { translation: 'The house has a big garden.', brokenTokens: ['tuin.', 'Het', 'een', 'heeft', 'grote', 'huis'], correctOrder: ['Het', 'huis', 'heeft', 'een', 'grote', 'tuin.'], hint: 'de tuin → een grote tuin.' },
    translations: [
      { promptEn: 'My house is bigger than your house.', promptAr: 'My house is bigger than yours.', answer: 'Mijn huis is groter dan jouw huis.' },
      { promptEn: 'It is a beautiful old city.', promptAr: 'This is a beautiful old city.', answer: 'Het is een mooie oude stad.' },
    ],
    freeWrite: {
      promptEn: 'Compare two cities or two phones in 2 sentences (use -er ... dan).',
      promptAr: 'Compare two cities or phones in two sentences (use -er ... dan).',
      minSentences: 2,
      sample: 'Amsterdam is groter dan Utrecht. Maar Utrecht is gezelliger en goedkoper.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Mijn huis is groter dan jouw huis.', translation: 'My house is bigger than your house.' },
      { text: 'Het is een mooie oude stad.', translation: 'It is a beautiful old city.' },
      { text: 'Deze jas is warmer.', translation: 'This coat is warmer.' },
    ],
    recall: [
      { scenarioEn: 'Say Amsterdam is bigger than Utrecht.', scenarioAr: 'Say Amsterdam is bigger than Utrecht.', cueNl: 'Amsterdam is ...', sampleAnswer: 'Amsterdam is groter dan Utrecht.', keywords: ['groter', 'dan'] },
      { scenarioEn: 'Say it is a beautiful house.', scenarioAr: 'Say it\'s a nice house.', cueNl: 'Het is een ...', sampleAnswer: 'Het is een mooi huis.', keywords: ['mooi', 'huis'] },
    ],
  },
};
