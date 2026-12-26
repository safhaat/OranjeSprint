// Offline content kits B: separable verbs, perfectum, imperfectum, subordinate clauses, adjectives.
import { c, chk, tok, type Kit } from './kitTypes';

export const KIT_SEPARABLE: Kit = {
  concepts: [
    c(
      'SCHEIDBARE WERKWOORDEN',
      'Bel ... op: de split-arc',
      'Scheidbare werkwoorden splitsen in de hoofdzin: het voorzetsel gaat naar het einde. Ik bel mijn moeder op.',
      {
        type: 'token_sentence',
        tokens: [tok(1, 'Ik'), tok(2, 'bel', { color: 'emerald', role: 'verb_v2' }), tok(3, 'mijn'), tok(4, 'moeder'), tok(5, 'vandaag', { color: 'sky' }), tok(6, 'op.', { color: 'purple', role: 'prefix' })],
        arcs: [{ from: 1, to: 5, label: 'bel ... op' }],
        translation: 'I am calling my mother today.',
      },
      { check: chk('Welke zin is goed?', ['Ik opbel mijn moeder.', 'Ik bel mijn moeder op.'], 1) },
    ),
    c(
      'BIJZIN & INFINITIEF',
      'In de bijzin blijft het bij elkaar',
      'Na een modaal werkwoord of in een bijzin blijft het scheidbare werkwoord één woord: Ik moet mijn moeder opbellen.',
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
      { nl: 'ophalen', en: 'to pick up', ar: 'يجيب من مكان — أُوبْهَالِن' },
      { nl: 'opruimen', en: 'to tidy up', ar: 'يرتب — أُوبْرَايْمِن' },
      { nl: 'uitslapen', en: 'to sleep in', ar: 'ينام لآخر اليوم — أَوْتْسْلَابِن' },
      { nl: 'pas', en: 'only (not until)', ar: 'بس / لحد — بَاس' },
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
    dictation: { audioText: 'Ik bel je even terug.', hint: 'Terugbellen.', translation: 'I will call you back.' },
  },
  writing: {
    surgery: { translation: 'I call my mother tomorrow.', brokenTokens: ['op.', 'Ik', 'mijn', 'bel', 'moeder', 'morgen'], correctOrder: ['Ik', 'bel', 'mijn', 'moeder', 'morgen', 'op.'], hint: 'Het voorzetsel "op" staat achteraan.' },
    translations: [
      { promptEn: 'I call my mother every day.', promptAr: 'بتصل بأمي كل يوم.', answer: 'Ik bel mijn moeder elke dag op.' },
      { promptEn: 'We are meeting at eight o\'clock.', promptAr: 'متقابلين الساعة تمانية.', answer: 'We spreken om acht uur af.' },
    ],
    freeWrite: {
      promptEn: 'Write 2 sentences with separable verbs: opstaan, opbellen, afspreken or meenemen.',
      promptAr: 'اكتب جملتين بأفعال منفصلة: opstaan أو opbellen أو afspreken أو meenemen.',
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
      { scenarioEn: 'Say you call your friend tonight.', scenarioAr: 'قول إنك هتكلم صاحبك بالليل.', cueNl: 'Ik bel mijn vriend ...', sampleAnswer: 'Ik bel mijn vriend vanavond op.', keywords: ['bel', 'op'] },
      { scenarioEn: 'Say you get up at seven o\'clock.', scenarioAr: 'قول إنك بتصحى الساعة سبعة.', cueNl: 'Ik sta om zeven uur ...', sampleAnswer: 'Ik sta om zeven uur op.', keywords: ['sta', 'op'] },
    ],
  },
};

export const KIT_PERFECTUM: Kit = {
  concepts: [
    c(
      'VOLTOOIDE TIJD',
      'Hebben + voltooid deelwoord',
      'Het perfectum vertelt over vroeger dat nu belangrijk is. Het voltooid deelwoord staat achteraan: Ik heb een boek gekocht.',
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
      'HEBBEN OF ZIJN?',
      'Beweging en blijven → zijn',
      'De meeste werkwoorden nemen hebben. Beweging van A naar B en zijn, blijven, gebeuren nemen zijn.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik ben naar school gefietst.', right: 'Ik heb naar school gefietst.' },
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
      { nl: 'boottocht', en: 'boat trip', ar: 'رحلة مركب — بُوتْتُوخْت', article: 'de' },
      { nl: 'genomen', en: 'taken', ar: 'مأخوذة — خِنُومِن' },
      { nl: 'pannenkoeken', en: 'pancakes', ar: 'بان كيك — بَانِنْكُوكِن' },
      { nl: 'heerlijk', en: 'delicious / lovely', ar: 'لذيذ — هِيرْلِك' },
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
    dictation: { audioText: 'Ik heb nieuwe schoenen gekocht.', hint: 'Voltooid deelwoord achteraan.', translation: 'I bought new shoes.' },
  },
  writing: {
    surgery: { translation: 'I bought a book yesterday.', brokenTokens: ['heb', 'Ik', 'gekocht.', 'gisteren', 'een', 'boek'], correctOrder: ['Ik', 'heb', 'gisteren', 'een', 'boek', 'gekocht.'], hint: 'Voltooid deelwoord achteraan.' },
    translations: [
      { promptEn: 'I have eaten a sandwich.', promptAr: 'أكلت ساندوتش.', answer: 'Ik heb een boterham gegeten.' },
      { promptEn: 'We went to Amsterdam yesterday.', promptAr: 'رحنا أمستردام إمبارح.', answer: 'We zijn gisteren naar Amsterdam gegaan.', alt: ['Wij zijn gisteren naar Amsterdam gegaan.'] },
    ],
    freeWrite: {
      promptEn: 'Write 2-3 sentences about what you did last weekend (perfectum).',
      promptAr: 'اكتب ٢-٣ جمل عن اللي عملته الأسبوع اللي فات (perfectum).',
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
      { scenarioEn: 'Say what you ate yesterday.', scenarioAr: 'قول أكلت إيه إمبارح.', cueNl: 'Ik heb gisteren ...', sampleAnswer: 'Ik heb gisteren een boterham gegeten.', keywords: ['heb', 'gegeten'] },
      { scenarioEn: 'Say you went to Amsterdam last weekend.', scenarioAr: 'قول إنك رحت أمستردام الأسبوع اللي فات.', cueNl: 'Ik ben ...', sampleAnswer: 'Ik ben vorig weekend naar Amsterdam gegaan.', keywords: ['ben', 'gegaan'] },
    ],
  },
};

export const KIT_IMPERFECTUM: Kit = {
  concepts: [
    c(
      'IMPERFECTUM',
      'Vroeger woonde ik...',
      'Het imperfectum beschrijft gewoontes en achtergrond in het verleden. Regel: stam + te/de; meervoud + ten/den.',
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
      'STERKE VORMEN',
      'was, had, ging, kwam, kon',
      'De belangrijkste onregelmatige vormen: ik was, ik had, ik ging, ik kwam, ik kon, ik wilde, ik moest, ik zou.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik gingde naar de winkel.', right: 'Ik ging naar de winkel.' },
          { wrong: 'Hij hadt een auto.', right: 'Hij had een auto.' },
          { wrong: 'Wij was moe.', right: 'Wij waren moe.' },
        ],
      },
      { check: chk('Welke vorm is goed?', ['Zij was moe.', 'Zij waren moe.', 'Zij is moe.'], 0) },
    ),
  ],
  reading: {
    title: 'Toen ik klein was',
    text: 'Toen ik klein was, woonden we in een dorp bij de zee. Mijn vader werkte op een boot en mijn moeder was lerares. Elke zomer zwommen we in de zee en aten we ijs op het strand. Ik had een hond die Max heette. We hadden niet veel geld, maar we waren gelukkig.',
    vocab: [
      { nl: 'dorp', en: 'village', ar: 'قرية — دُورْب', article: 'het' },
      { nl: 'lerares', en: 'female teacher', ar: 'مدرسة — لِيرَارِس', article: 'de' },
      { nl: 'heette', en: 'was called', ar: 'اسمه كان — هِيتِ' },
      { nl: 'gelukkig', en: 'happy / fortunately', ar: 'مبسوط / لحسن الحظ — خِلُوكِخ' },
    ],
    gistQuestion: { question: 'Waar werkte de vader?', answer: 'Mijn vader werkte op een boot en mijn moeder was lerares.' },
    checks: [{ before: 'We hadden niet veel geld,', after: 'we waren gelukkig.', options: ['maar', 'omdat', 'dus'], answer: 'maar' }],
  },
  listening: {
    title: 'Vroeger',
    script: [
      { speaker: 'A', text: 'Wat deed je vroeger in de zomer?', translation: 'What did you use to do in the summer?' },
      { speaker: 'B', text: 'Vroeger ging ik altijd naar mijn oma in Friesland.', translation: 'I always used to go to my grandmother in Friesland.' },
      { speaker: 'A', text: 'Wat was daar leuk?', translation: 'What was fun there?' },
      { speaker: 'B', text: 'We zwommen elke dag en we aten altijd verse vis.', translation: 'We swam every day and we always ate fresh fish.' },
    ],
    gistQuestion: { question: 'Waar ging de spreker in de zomer naartoe?', options: ['Naar oma in Friesland', 'Naar het strand in Spanje', 'Naar school'], answerIndex: 0 },
    dictation: { audioText: 'We zwommen elke dag.', hint: 'Verleden tijd van zwemmen.', translation: 'We swam every day.' },
  },
  writing: {
    surgery: { translation: 'When I was small, we lived in a village.', brokenTokens: ['in', 'Toen', 'dorp.', 'woonden', 'ik', 'klein', 'was,', 'we', 'een'], correctOrder: ['Toen', 'ik', 'klein', 'was,', 'woonden', 'we', 'in', 'een', 'dorp.'], hint: 'Bijzin eerst: werkwoord achteraan.' },
    translations: [
      { promptEn: 'Yesterday I was very tired.', promptAr: 'إمبارح كنت تعبان جداً.', answer: 'Gisteren was ik heel moe.' },
      { promptEn: 'When I was young, I lived in Cairo.', promptAr: 'لما كنت صغير، سكنت في القاهرة.', answer: 'Toen ik jong was, woonde ik in Caïro.' },
    ],
    freeWrite: {
      promptEn: 'Write 2-3 sentences about your childhood with the imperfectum.',
      promptAr: 'اكتب ٢-٣ جمل عن طفولتك بالماضي (imperfectum).',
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
      { scenarioEn: 'Say where you lived when you were small.', scenarioAr: 'قول كنت ساكن فين وأنت صغير.', cueNl: 'Toen ik klein was, ...', sampleAnswer: 'Toen ik klein was, woonde ik in Caïro.', keywords: ['toen', 'woonde'] },
      { scenarioEn: 'Say you were tired yesterday.', scenarioAr: 'قول إنك كنت تعبان إمبارح.', cueNl: 'Gisteren ...', sampleAnswer: 'Gisteren was ik heel moe.', keywords: ['was', 'moe'] },
    ],
  },
};

export const KIT_BIJZIN: Kit = {
  concepts: [
    c(
      'BIJZINNEN',
      'Want = SVO, omdat = werkwoord achteraan',
      'Want houdt de gewone volgorde: want ik ben ziek. Omdat, dat en als sturen het werkwoord naar het einde: omdat ik ziek ben.',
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
        arcs: [{ from: 4, to: 6, label: 'bijzin: werkwoord achteraan' }],
        translation: 'I am staying home because I am sick.',
      },
      { check: chk('Welke zin is goed?', ['Ik blijf thuis, omdat ik ben ziek.', 'Ik blijf thuis, omdat ik ziek ben.'], 1) },
    ),
    c(
      'VERGELIJK',
      'Dezelfde betekenis, andere plek',
      'Want en omdat betekenen hetzelfde, maar de woordvolgorde verschilt. Kijk goed naar de plek van het werkwoord.',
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
      { nl: 'geregeld', en: 'arranged / organised', ar: 'منظم — خِرِيخِلْت' },
      { nl: 'voorlopig', en: 'for now', ar: 'مؤقتاً — ڤُورْلُوبِخ' },
      { nl: 'vooral', en: 'especially', ar: 'خصوصاً — ڤُورَال' },
      { nl: 'direct', en: 'direct', ar: 'مباشر — دِيرِكْت' },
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
    dictation: { audioText: 'Ik ben laat omdat de bus niet kwam.', hint: 'Omdat + werkwoord achteraan.', translation: 'I am late because the bus did not come.' },
  },
  writing: {
    surgery: { translation: 'I am staying home because I am sick.', brokenTokens: ['omdat', 'Ik', 'thuis', 'blijf', 'ziek', 'ik', 'ben.'], correctOrder: ['Ik', 'blijf', 'thuis', 'omdat', 'ik', 'ziek', 'ben.'], hint: 'Omdat stuurt "ben" naar het einde.' },
    translations: [
      { promptEn: 'I am staying home because I am sick.', promptAr: 'قاعد في البيت عشان أنا عيان.', answer: 'Ik blijf thuis, omdat ik ziek ben.', alt: ['Ik blijf thuis omdat ik ziek ben.'] },
      { promptEn: 'He is not coming, because he has no time.', promptAr: 'هو مش جاي عشان معندوش وقت.', answer: 'Hij komt niet, omdat hij geen tijd heeft.' },
    ],
    freeWrite: {
      promptEn: 'Write 2 sentences: one with "want" and one with "omdat".',
      promptAr: 'اكتب جملتين: واحدة بـ want وواحدة بـ omdat.',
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
      { scenarioEn: 'Say why you learn Dutch (use omdat).', scenarioAr: 'قول ليه بتتعلم هولندي (استخدم omdat).', cueNl: 'Ik leer Nederlands, omdat ...', sampleAnswer: 'Ik leer Nederlands, omdat ik in Nederland woon.', keywords: ['omdat', 'leer'] },
      { scenarioEn: 'Say you are staying home because you are tired.', scenarioAr: 'قول إنك قاعد في البيت عشان تعبان.', cueNl: 'Ik blijf thuis, omdat ...', sampleAnswer: 'Ik blijf thuis, omdat ik moe ben.', keywords: ['omdat', 'moe'] },
    ],
  },
};

export const KIT_ADJECTIVES: Kit = {
  concepts: [
    c(
      'ADJECTIEVEN',
      'Een groot huis, maar het grote huis',
      'Na "een" bij het-woorden: geen -e (een groot huis). In alle andere gevallen: wél -e (het grote huis, de grote tafel).',
      {
        type: 'formula_pills',
        pills: [
          { label: 'een', color: 'blue' },
          { label: 'groot', color: 'orange' },
          { label: 'huis', color: 'plain' },
        ],
        example: 'een groot huis / het grote huis',
        exampleEn: 'a big house / the big house',
        note: 'Uitzondering: een + het-woord zonder -e.',
      },
      { check: chk('Wat is goed?', ['een grote huis', 'een groot huis'], 1) },
    ),
    c(
      'VERGELIJKEN',
      'Groter dan, het grootst',
      'Vergelijk altijd met "dan", nooit met "als". Korte woorden: -er en -st. Uitzonderingen: goed → beter → best, veel → meer → meest.',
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
      { nl: 'tuin', en: 'garden', ar: 'جنينة — تَايْن', article: 'de' },
      { nl: 'moderner', en: 'more modern', ar: 'أحدث — مُودِرْنِر' },
      { nl: 'keuze', en: 'choice', ar: 'اختيار — كُوزِ', article: 'de' },
      { nl: 'eerste', en: 'first', ar: 'الأول — إِيرْسْتِ' },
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
    dictation: { audioText: 'Deze jas is warmer.', hint: 'Vergrotende trap van warm.', translation: 'This coat is warmer.' },
  },
  writing: {
    surgery: { translation: 'The house has a big garden.', brokenTokens: ['tuin.', 'Het', 'een', 'heeft', 'grote', 'huis'], correctOrder: ['Het', 'huis', 'heeft', 'een', 'grote', 'tuin.'], hint: 'de tuin → een grote tuin.' },
    translations: [
      { promptEn: 'My house is bigger than your house.', promptAr: 'بيتي أكبر من بيتك.', answer: 'Mijn huis is groter dan jouw huis.' },
      { promptEn: 'It is a beautiful old city.', promptAr: 'دي مدينة قديمة جميلة.', answer: 'Het is een mooie oude stad.' },
    ],
    freeWrite: {
      promptEn: 'Compare two cities or two phones in 2 sentences (use -er ... dan).',
      promptAr: 'قارن بين مدينتين أو موبايلين في جملتين (استخدم -er ... dan).',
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
      { scenarioEn: 'Say Amsterdam is bigger than Utrecht.', scenarioAr: 'قول أمستردام أكبر من أوتريخت.', cueNl: 'Amsterdam is ...', sampleAnswer: 'Amsterdam is groter dan Utrecht.', keywords: ['groter', 'dan'] },
      { scenarioEn: 'Say it is a beautiful house.', scenarioAr: 'قول إنه بيت جميل.', cueNl: 'Het is een ...', sampleAnswer: 'Het is een mooi huis.', keywords: ['mooi', 'huis'] },
    ],
  },
};
