// Offline content kits C: er, relative clauses, passive, te + infinitive, zou + reflexive.
import { c, chk, tok, type Kit } from './kitTypes';

export const KIT_ER: Kit = {
  concepts: [
    c(
      'ER IS / ER ZIJN',
      'Er wijst op iets dat bestaat',
      'Er is + enkelvoud, er zijn + meervoud. Gebruik het als iets bestaat of ergens is: Er is een kat in de tuin.',
      {
        type: 'token_sentence',
        tokens: [tok(1, 'Er', { color: 'teal', role: 'er' }), tok(2, 'is', { color: 'emerald' }), tok(3, 'een'), tok(4, 'kat'), tok(5, 'in'), tok(6, 'de', { color: 'blue' }), tok(7, 'tuin.', { color: 'plain' })],
        translation: 'There is a cat in the garden.',
      },
      { check: chk('Wat is goed?', ['Er is drie stoelen.', 'Er zijn drie stoelen.'], 1) },
    ),
    c(
      'ER + VOORZETSEL',
      'Ervoor, eraan, erop',
      'Een ding na een voorzetsel? Maak er + voorzetsel: erover, eraan, erop, ermee. Bij personen gebruik je over hem / aan haar.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik denk over het.', right: 'Ik denk erover.' },
          { wrong: 'Ik praat over het met mijn baas.', right: 'Ik praat erover met mijn baas.' },
          { wrong: 'Ik wacht op het.', right: 'Ik wacht erop.' },
        ],
      },
      { check: chk('Wat is goed?', ['Ik wacht erop.', 'Ik wacht op er.'], 0) },
    ),
  ],
  reading: {
    title: 'Er is plek genoeg',
    text: 'In onze straat is er sinds kort een nieuw café. Er zijn veel tafels en er is ook een klein terras. Ik ga er graag heen, omdat er altijd leuke mensen zijn. Mijn vrienden zitten er vaak op zondag. Ik heb er nog nooit iets slechts gegeten. Kom je er ook eens langs?',
    vocab: [
      { nl: 'sinds kort', en: 'recently', ar: 'من فترة قصيرة — سِينْتْس كُورْت' },
      { nl: 'terras', en: 'terrace', ar: 'تراس — تِيرَاس', article: 'het' },
      { nl: 'heen', en: 'there (direction)', ar: 'ناحية هناك — هِين' },
      { nl: 'iets slechts', en: 'something bad', ar: 'حاجة وحشة — سْلِيخْتْس' },
    ],
    gistQuestion: { question: 'Wat is er nieuw in de straat?', answer: 'In onze straat is er sinds kort een nieuw café.' },
    checks: [{ before: 'Ik ga er graag heen,', after: 'er altijd leuke mensen zijn.', options: ['want', 'omdat', 'dus'], answer: 'omdat' }],
  },
  listening: {
    title: 'In het hotel',
    script: [
      { speaker: 'A', text: 'Is er nog een kamer vrij?', translation: 'Is there still a room available?' },
      { speaker: 'B', text: 'Ja, er is nog één kamer. Er zitten wel twee losse bedden in.', translation: 'Yes, there is one room left. It does have two single beds.' },
      { speaker: 'A', text: 'Is er ook een bad?', translation: 'Is there also a bath?' },
      { speaker: 'B', text: 'Nee, maar er is wel een douche. Er is gratis wifi op de kamer.', translation: 'No, but there is a shower. There is free Wi-Fi in the room.' },
    ],
    gistQuestion: { question: 'Hoeveel kamers zijn er vrij?', options: ['Eén', 'Twee', 'Geen'], answerIndex: 0 },
    dictation: { audioText: 'Er is nog een kamer vrij.', hint: 'Er is...', translation: 'There is still a room available.' },
  },
  writing: {
    surgery: { translation: 'There are many tables.', brokenTokens: ['tafels.', 'Er', 'veel', 'zijn'], correctOrder: ['Er', 'zijn', 'veel', 'tafels.'], hint: 'Er + zijn + meervoud.' },
    translations: [
      { promptEn: 'There is a cat in the garden.', promptAr: 'فيه قطة في الجنينة.', answer: 'Er is een kat in de tuin.' },
      { promptEn: 'I am thinking about it.', promptAr: 'بفكر فيه.', answer: 'Ik denk erover.' },
    ],
    freeWrite: {
      promptEn: 'Describe your street in 2 sentences with "er is / er zijn".',
      promptAr: 'اوصف شارعك في جملتين بـ er is / er zijn.',
      minSentences: 2,
      sample: 'In mijn straat is er een kleine supermarkt. Er zijn ook twee cafés en er is een park.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Er is een kat in de tuin.', translation: 'There is a cat in the garden.' },
      { text: 'Er zijn veel tafels.', translation: 'There are many tables.' },
      { text: 'Ik denk erover.', translation: 'I am thinking about it.' },
    ],
    recall: [
      { scenarioEn: 'Say there is a supermarket in your street.', scenarioAr: 'قول فيه سوبر ماركت في شارعك.', cueNl: 'Er is ...', sampleAnswer: 'Er is een supermarkt in mijn straat.', keywords: ['er', 'is'] },
      { scenarioEn: 'Say you are waiting for it (erop wachten).', scenarioAr: 'قول إنك مستني ده (erop wachten).', cueNl: 'Ik wacht ...', sampleAnswer: 'Ik wacht erop.', keywords: ['wacht', 'erop'] },
    ],
  },
};

export const KIT_RELATIVE: Kit = {
  concepts: [
    c(
      'RELATIEVE BIJZIN',
      'Die, dat of wat?',
      'De-woorden → die. Het-woorden → dat. Na alles, iets, niets en veel → wat. Het werkwoord staat aan het einde van de bijzin.',
      {
        type: 'token_sentence',
        tokens: [tok(1, 'De', { color: 'blue' }), tok(2, 'man'), tok(3, 'die', { color: 'purple', role: 'relative' }), tok(4, 'daar', { color: 'sky' }), tok(5, 'woont,', { color: 'emerald' }), tok(6, 'is', { color: 'emerald' }), tok(7, 'mijn'), tok(8, 'buurman.')],
        arcs: [{ from: 1, to: 4, label: 'die = de-woord' }],
        translation: 'The man who lives there is my neighbour.',
      },
      { check: chk('Wat is goed?', ['Het boek die ik lees is goed.', 'Het boek dat ik lees is goed.'], 1) },
    ),
    c(
      'WAT & WAAR + PREP',
      'Alles wat, de man met wie',
      'Na onbepaalde woorden gebruik je wat: alles wat ik zeg. Voor personen na een voorzetsel: met wie. Voor dingen: waar + voorzetsel: waarover.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'De vrouw wie ik ken, is aardig.', right: 'De vrouw die ik ken, is aardig.' },
          { wrong: 'Het huis wat daar staat, is oud.', right: 'Het huis dat daar staat, is oud.' },
          { wrong: 'Alles die hij zegt, is waar.', right: 'Alles wat hij zegt, is waar.' },
        ],
      },
      { check: chk('Wat is goed?', ['Iets die ik niet snap', 'Iets wat ik niet snap'], 1) },
    ),
  ],
  reading: {
    title: 'Mijn favoriete plek',
    text: 'Mijn favoriete plek is een klein café dat aan de gracht ligt. De eigenaar, die uit Turkije komt, maakt de beste koffie van de stad. Ik ga daar elke zaterdag heen met mijn vriendin, die er ook graag komt. Het boek dat ik daar lees, gaat over iemand die zijn land verlaat. Alles wat ik daar meemaak, voelt vertrouwd.',
    vocab: [
      { nl: 'gracht', en: 'canal', ar: 'ترعة — خْرَاخْت', article: 'de' },
      { nl: 'eigenaar', en: 'owner', ar: 'صاحب المكان — أَيْخِنَار', article: 'de' },
      { nl: 'vertrouwd', en: 'familiar', ar: 'مألوف — ڤِرْتْرَاوْت' },
      { nl: 'meemaakt', en: 'experiences', ar: 'بيعيشها — مِيمَاكْت' },
    ],
    gistQuestion: { question: 'Waar ligt het favoriete café?', answer: 'Mijn favoriete plek is een klein café dat aan de gracht ligt.' },
    checks: [{ before: 'De eigenaar,', after: 'uit Turkije komt, maakt de beste koffie.', options: ['die', 'dat', 'wat'], answer: 'die' }],
  },
  listening: {
    title: 'Een nieuwe collega',
    script: [
      { speaker: 'A', text: 'Ken je de nieuwe collega die maandag begint?', translation: 'Do you know the new colleague who starts on Monday?' },
      { speaker: 'B', text: 'Ja, dat is de jongen die in Utrecht woont.', translation: 'Yes, that is the boy who lives in Utrecht.' },
      { speaker: 'A', text: 'En het project dat hij krijgt, is best moeilijk.', translation: 'And the project that he gets is quite difficult.' },
      { speaker: 'B', text: 'Klopt, maar hij is iemand die snel leert.', translation: 'True, but he is someone who learns fast.' },
    ],
    gistQuestion: { question: 'Waar woont de nieuwe collega?', options: ['In Utrecht', 'In Amsterdam', 'In Turkije'], answerIndex: 0 },
    dictation: { audioText: 'De jongen die in Utrecht woont.', hint: 'Die of dat?', translation: 'The boy who lives in Utrecht.' },
  },
  writing: {
    surgery: { translation: 'The man who lives there is my neighbour.', brokenTokens: ['buurman.', 'De', 'daar', 'man', 'is', 'die', 'mijn', 'woont,'], correctOrder: ['De', 'man', 'die', 'daar', 'woont,', 'is', 'mijn', 'buurman.'], hint: 'die + ... + werkwoord, dan de hoofdzin.' },
    translations: [
      { promptEn: 'The book that I read is very good.', promptAr: 'الكتاب اللي بقراه حلو جداً.', answer: 'Het boek dat ik lees, is heel goed.' },
      { promptEn: 'The woman who lives next to me is a doctor.', promptAr: 'الست اللي ساكنة جنبي دكتورة.', answer: 'De vrouw die naast mij woont, is dokter.', alt: ['De vrouw die naast me woont, is dokter.'] },
    ],
    freeWrite: {
      promptEn: 'Describe a person or place you like in 2 sentences using die/dat/wat.',
      promptAr: 'اوصف شخص أو مكان بتحبه في جملتين بـ die/dat/wat.',
      minSentences: 2,
      sample: 'Mijn buurman, die uit Egypte komt, kookt heel goed. Het café dat naast mijn huis is, maakt lekkere koffie.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'De man die daar woont, is mijn buurman.', translation: 'The man who lives there is my neighbour.' },
      { text: 'Het boek dat ik lees, is heel goed.', translation: 'The book that I am reading is very good.' },
      { text: 'Alles wat ik daar meemaak, voelt vertrouwd.', translation: 'Everything I experience there feels familiar.' },
    ],
    recall: [
      { scenarioEn: 'Describe your best friend using "die".', scenarioAr: 'اوصف أعز صاحبك بـ die.', cueNl: 'Mijn beste vriend, die ...', sampleAnswer: 'Mijn beste vriend, die in Caïro woont, is heel grappig.', keywords: ['die'] },
      { scenarioEn: 'Say something you find difficult (iets wat...).', scenarioAr: 'قول حاجة بتلاقيها صعبة (iets wat...).', cueNl: 'Iets wat ik moeilijk vind, is ...', sampleAnswer: 'Iets wat ik moeilijk vind, is spreken.', keywords: ['wat'] },
    ],
  },
};

export const KIT_PASSIVE: Kit = {
  concepts: [
    c(
      'PASSIEF',
      'Worden = proces, zijn = resultaat',
      'Worden beschrijft wat er gebeurt: Het huis wordt gebouwd. Zijn beschrijft het resultaat: Het huis is gebouwd.',
      {
        type: 'token_sentence',
        tokens: [tok(1, 'Het'), tok(2, 'huis'), tok(3, 'wordt', { color: 'purple', role: 'passive' }), tok(4, 'elke', { color: 'sky' }), tok(5, 'week', { color: 'sky' }), tok(6, 'schoongemaakt.', { color: 'emerald' })],
        translation: 'The house is cleaned every week.',
      },
      { ruleEnHint: 'Worden = process, zijn = result.', check: chk('Wat is goed als het ELKE WEEK gebeurt?', ['Het huis wordt elke week schoongemaakt.', 'Het huis is elke week schoongemaakt.'], 0) },
    ),
    c(
      'DOOR WIE?',
      'De handeling staat centraal',
      'De nadruk ligt op de actie, niet op de persoon. Wie het doet? Gebruik "door": De deur wordt door de monteur gemaakt.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'De deur wordt door de monteur gemaakt. (het resultaat is nu klaar)', right: 'De deur is door de monteur gemaakt. (het resultaat is nu klaar)' },
          { wrong: 'Het feest werden gevierd.', right: 'Het feest werd gevierd.' },
          { wrong: 'De winkel is morgen geopend door de baas. (toekomst)', right: 'De winkel wordt morgen door de baas geopend.' },
        ],
      },
      { check: chk('Wat is goed?', ['Het brood is gebakken. (nu klaar)', 'Het brood wordt gebakken. (nu klaar)'], 0, 'Resultaat = zijn.') },
    ),
  ],
  reading: {
    title: 'De stad verandert',
    text: 'Onze stad wordt de laatste jaren snel mooier. Er worden veel nieuwe huizen gebouwd en het oude station wordt op dit moment verbouwd. De straten worden breder gemaakt en er worden meer bomen geplant. Vorig jaar is er al een nieuw park geopend. Het werk wordt door vrijwilligers gedaan, dus het kost weinig geld. Iedereen is blij met het resultaat.',
    vocab: [
      { nl: 'verbouwd', en: 'renovated', ar: 'بيتجدّد — ڤِرْبَاوْت' },
      { nl: 'vrijwilligers', en: 'volunteers', ar: 'متطوعين — ڤْرَايْڤِلِخِرْس' },
      { nl: 'geopend', en: 'opened', ar: 'مفتوح — خِأُوبِنْت' },
      { nl: 'geplant', en: 'planted', ar: 'مزروع — خِيبْلَانْت' },
    ],
    gistQuestion: { question: 'Wie doet het werk in het park?', answer: 'Het werk wordt door vrijwilligers gedaan, dus het kost weinig geld.' },
    checks: [{ before: 'De straten worden breder gemaakt', after: 'er worden meer bomen geplant.', options: ['en', 'maar', 'want'], answer: 'en' }],
  },
  listening: {
    title: 'In het ziekenhuis',
    script: [
      { speaker: 'A', text: 'Wanneer wordt mijn moeder geopereerd?', translation: 'When will my mother be operated on?' },
      { speaker: 'B', text: 'Morgenochtend wordt ze geopereerd door dokter Smit.', translation: 'Tomorrow morning she will be operated on by doctor Smit.' },
      { speaker: 'A', text: 'Is ze daarna weer beter?', translation: 'Will she be better after that?' },
      { speaker: 'B', text: 'Ze moet nog een paar dagen blijven, omdat ze goed gecontroleerd moet worden.', translation: 'She has to stay a few more days, because she must be checked properly.' },
    ],
    gistQuestion: { question: 'Wanneer wordt de moeder geopereerd?', options: ['Morgenochtend', 'Vandaag', 'Volgende week'], answerIndex: 0 },
    dictation: { audioText: 'Morgenochtend wordt ze geopereerd.', hint: 'Passief met worden.', translation: 'Tomorrow morning she will be operated on.' },
  },
  writing: {
    surgery: { translation: 'The house is cleaned every week.', brokenTokens: ['wordt', 'Het', 'elke', 'huis', 'week', 'schoongemaakt.'], correctOrder: ['Het', 'huis', 'wordt', 'elke', 'week', 'schoongemaakt.'], hint: 'wordt op plek 2, voltooid deelwoord achteraan.' },
    translations: [
      { promptEn: 'The house is being built.', promptAr: 'البيت بيتبني.', answer: 'Het huis wordt gebouwd.' },
      { promptEn: 'The shop is opened by the manager.', promptAr: 'المحل بيتفتح على إيد المدير.', answer: 'De winkel wordt door de manager geopend.' },
    ],
    freeWrite: {
      promptEn: 'Describe two things that happen in your city (passive with worden).',
      promptAr: 'اوصف حاجتين بيحصلوا في مدينتك (passief بـ worden).',
      minSentences: 2,
      sample: 'In mijn stad worden veel huizen gebouwd. Ook worden er nieuwe fietspaden gemaakt.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Het huis wordt elke week schoongemaakt.', translation: 'The house is cleaned every week.' },
      { text: 'Er worden veel huizen gebouwd.', translation: 'Many houses are being built.' },
      { text: 'Het werk wordt door vrijwilligers gedaan.', translation: 'The work is done by volunteers.' },
    ],
    recall: [
      { scenarioEn: 'Say your street is being renovated.', scenarioAr: 'قول إن شارعك بيتم تجديده.', cueNl: 'Mijn straat wordt ...', sampleAnswer: 'Mijn straat wordt gerenoveerd.', keywords: ['wordt'] },
      { scenarioEn: 'Say the work is done by volunteers.', scenarioAr: 'قول إن الشغل بيتعمل على إيد متطوعين.', cueNl: 'Het werk wordt door ...', sampleAnswer: 'Het werk wordt door vrijwilligers gedaan.', keywords: ['wordt', 'vrijwilligers'] },
    ],
  },
};

export const KIT_INFINITIVE: Kit = {
  concepts: [
    c(
      'OM ... TE',
      'Waarom doe je het?',
      'Gebruik om ... te + infinitief voor een doel: Ik ga naar de winkel om brood te kopen. "Te" staat direct voor het hele werkwoord.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'om', color: 'purple' },
          { label: 'iets', color: 'plain' },
          { label: 'te + infinitief', color: 'emerald' },
        ],
        example: 'Ik ga naar de winkel om brood te kopen.',
        exampleEn: 'I go to the shop to buy bread.',
      },
      { check: chk('Wat is goed?', ['Ik bel je om te vragen iets.', 'Ik bel je om iets te vragen.'], 1) },
    ),
    c(
      'ZITTEN / STAAN / LIGGEN TE',
      'Nu bezig zijn',
      'Nederlands gebruikt zitten, staan of liggen + te + infinitief voor "aan het doen zijn": Hij zit te lezen.',
      {
        type: 'token_sentence',
        tokens: [tok(1, 'Hij'), tok(2, 'zit', { color: 'emerald' }), tok(3, 'in'), tok(4, 'de', { color: 'blue' }), tok(5, 'tuin'), tok(6, 'te', { color: 'teal', role: 'particle' }), tok(7, 'lezen.', { color: 'purple' })],
        translation: 'He is reading in the garden.',
      },
      { check: chk('Wat is goed?', ['Zij staat te wachten op de bus.', 'Zij staat wachten op de bus te.'], 0) },
    ),
  ],
  reading: {
    title: 'Een gewone woensdag',
    text: 'Als ik thuiskom, ben ik moe en ga ik even zitten om uit te rusten. Mijn vriend staat in de keuken te koken. Het ruikt heerlijk! Ik lig soms op de bank te lezen, maar vandaag help ik hem. Na het eten proberen we altijd een uurtje te wandelen. Daarna proberen we niet aan het werk te denken.',
    vocab: [
      { nl: 'uitrusten', en: 'to rest', ar: 'يرتاح — أَوْتْرُسْتِن' },
      { nl: 'ruiken', en: 'to smell', ar: 'ريحته — رَايْكِن' },
      { nl: 'wandelen', en: 'to stroll', ar: 'يتمشى — ڤَانْدِلِن' },
      { nl: 'proberen', en: 'to try', ar: 'يحاول — بْرُوبِيرِن' },
    ],
    gistQuestion: { question: 'Wat doet de vriend in de keuken?', answer: 'Mijn vriend staat in de keuken te koken.' },
    checks: [{ before: 'Ik ga even zitten', after: 'uit te rusten.', options: ['om', 'te', 'en'], answer: 'om' }],
  },
  listening: {
    title: 'Wat ben je aan het doen?',
    script: [
      { speaker: 'A', text: 'Hoi, wat ben je aan het doen?', translation: 'Hi, what are you doing?' },
      { speaker: 'B', text: 'Ik zit een boek te lezen. En jij?', translation: 'I am reading a book. And you?' },
      { speaker: 'A', text: 'Ik sta te wachten op de bus. Ik kom over tien minuten.', translation: 'I am waiting for the bus. I will be there in ten minutes.' },
      { speaker: 'B', text: 'Top, dan zet ik koffie voor je.', translation: 'Great, then I will make coffee for you.' },
    ],
    gistQuestion: { question: 'Wat doet B op dit moment?', options: ['Een boek lezen', 'Koffie zetten', 'Wachten op de bus'], answerIndex: 0 },
    dictation: { audioText: 'Ik zit een boek te lezen.', hint: 'zitten + te + infinitief.', translation: 'I am reading a book.' },
  },
  writing: {
    surgery: { translation: 'I go to the shop to buy bread.', brokenTokens: ['om', 'Ik', 'brood', 'naar', 'ga', 'kopen', 'de', 'winkel', 'te'], correctOrder: ['Ik', 'ga', 'naar', 'de', 'winkel', 'om', 'brood', 'te', 'kopen.'], hint: 'om ... te + infinitief aan het einde.' },
    translations: [
      { promptEn: 'I am reading a book (zitten te).', promptAr: 'قاعد أقرأ كتاب.', answer: 'Ik zit een boek te lezen.' },
      { promptEn: 'I call you to ask something.', promptAr: 'بتصل بيك عشان أسأل حاجة.', answer: 'Ik bel je om iets te vragen.' },
    ],
    freeWrite: {
      promptEn: 'Write 2 sentences: what are you doing right now, and why do you go somewhere?',
      promptAr: 'اكتب جملتين: بتعمل إيه دلوقتي، ولمين بتروح مكان.',
      minSentences: 2,
      sample: 'Ik zit in de keuken te koken. Daarna ga ik naar de winkel om brood te kopen.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Ik zit in de keuken te koken.', translation: 'I am cooking in the kitchen.' },
      { text: 'Ik ga naar de winkel om brood te kopen.', translation: 'I am going to the shop to buy bread.' },
      { text: 'Hij staat in de tuin te werken.', translation: 'He is working in the garden.' },
    ],
    recall: [
      { scenarioEn: 'Say you are drinking coffee (zitten te).', scenarioAr: 'قول إنك قاعد تشرب قهوة.', cueNl: 'Ik zit koffie ...', sampleAnswer: 'Ik zit koffie te drinken.', keywords: ['zit', 'te'] },
      { scenarioEn: 'Say you go to the shop to buy bread.', scenarioAr: 'قول إنك رايح الدكان تشتري عيش.', cueNl: 'Ik ga naar de winkel om ...', sampleAnswer: 'Ik ga naar de winkel om brood te kopen.', keywords: ['om', 'te', 'kopen'] },
    ],
  },
};

export const KIT_ZOU_REFLEXIVE: Kit = {
  concepts: [
    c(
      'ZOU / ZOUDEN',
      'Beleefd en hypothetisch',
      'Zou maakt een vraag beleefd: Zou u mij kunnen helpen? Het beschrijft ook iets dat niet echt is: Als ik rijk was, zou ik reizen.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Zou u', color: 'purple' },
          { label: 'mij', color: 'blue' },
          { label: 'kunnen helpen?', color: 'emerald' },
        ],
        example: 'Zou u mij kunnen helpen?',
        exampleEn: 'Could you help me?',
      },
      { check: chk('Welke zin is het meest beleefd?', ['Help me!', 'Kun je me helpen?', 'Zou u mij kunnen helpen?'], 2) },
    ),
    c(
      'REFLEXIEVE WERKWOORDEN',
      'Voelen, vergissen, herinneren',
      'Sommige werkwoorden hebben een reflexief woordje: ik voel me, jij voelt je, hij voelt zich, wij voelen ons. Leer het woordje mee.',
      {
        type: 'token_sentence',
        tokens: [tok(1, 'Ik'), tok(2, 'voel', { color: 'emerald' }), tok(3, 'me', { color: 'teal', role: 'reflexive' }), tok(4, 'vandaag', { color: 'sky' }), tok(5, 'niet', { color: 'rose' }), tok(6, 'zo'), tok(7, 'goed.')],
        arcs: [{ from: 1, to: 2, label: 'voelen + me' }],
        translation: 'I do not feel so well today.',
      },
      { check: chk('Wat is goed?', ['Ik vergis me vaak.', 'Ik vergis vaak.'], 0) },
    ),
  ],
  reading: {
    title: 'Als ik rijk was...',
    text: 'Als ik rijk was, zou ik een huis aan de zee kopen. Ik zou elke ochtend in zee zwemmen en daarna zou ik een boek schrijven. Mijn vrienden zouden vaak langskomen. We zouden samen koken en veel reizen. Maar helaas ben ik niet rijk. Toch voel ik me gelukkig, want ik heb lieve mensen om me heen. Ik zou wel graag meer vrije tijd willen hebben.',
    vocab: [
      { nl: 'rijk', en: 'rich', ar: 'غني — رَايْك' },
      { nl: 'langskomen', en: 'to come by', ar: 'يعدي عليك — لَانْخْسْكُومِن' },
      { nl: 'helaas', en: 'unfortunately', ar: 'للأسف — هِيلَاس' },
      { nl: 'vrije tijd', en: 'free time', ar: 'وقت فراغ — ڤْرَايِ تَايْت' },
    ],
    gistQuestion: { question: 'Wat zou de schrijver kopen als hij rijk was?', answer: 'Als ik rijk was, zou ik een huis aan de zee kopen.' },
    checks: [{ before: 'Toch voel ik me gelukkig,', after: 'ik heb lieve mensen om me heen.', options: ['want', 'omdat', 'maar'], answer: 'want' }],
  },
  listening: {
    title: 'In het restaurant',
    script: [
      { speaker: 'A', text: 'Goedemiddag, zou u een tafel voor twee hebben?', translation: 'Good afternoon, would you have a table for two?' },
      { speaker: 'B', text: 'Ja hoor. Wilt u binnen of buiten zitten?', translation: 'Yes, of course. Would you like to sit inside or outside?' },
      { speaker: 'A', text: 'Buiten, graag. Zou u ons de kaart kunnen brengen?', translation: 'Outside, please. Could you bring us the menu?' },
      { speaker: 'B', text: 'Natuurlijk. Voelt u zich vrij om iets te vragen.', translation: 'Of course. Feel free to ask anything.' },
    ],
    gistQuestion: { question: 'Waar willen ze zitten?', options: ['Buiten', 'Binnen', 'Bij de bar'], answerIndex: 0 },
    dictation: { audioText: 'Zou u ons de kaart kunnen brengen?', hint: 'Beleefd met zou u ...', translation: 'Could you bring us the menu?' },
  },
  writing: {
    surgery: { translation: 'I do not feel well today.', brokenTokens: ['me', 'Ik', 'niet', 'voel', 'vandaag', 'goed.'], correctOrder: ['Ik', 'voel', 'me', 'vandaag', 'niet', 'goed.'], hint: 'Reflexief woordje "me" direct na het werkwoord.' },
    translations: [
      { promptEn: 'Could you help me, please? (formal)', promptAr: 'حضرتك تقدر تساعدني لو سمحت؟', answer: 'Zou u mij kunnen helpen, alstublieft?', alt: ['Zou u me kunnen helpen?'] },
      { promptEn: 'I am mistaken (zich vergissen).', promptAr: 'أنا غلطان / اتلخبطت.', answer: 'Ik vergis me.' },
    ],
    freeWrite: {
      promptEn: 'Write 2 polite requests with "Zou u ... kunnen ...?"',
      promptAr: 'اكتب طلبين مؤدبين بـ Zou u ... kunnen ...?',
      minSentences: 2,
      sample: 'Zou u mij de weg kunnen wijzen? Zou u wat langzamer kunnen praten?',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Zou u mij kunnen helpen?', translation: 'Could you help me?' },
      { text: 'Ik voel me vandaag niet zo goed.', translation: 'I do not feel so well today.' },
      { text: 'Zou u ons de kaart kunnen brengen?', translation: 'Could you bring us the menu?' },
    ],
    recall: [
      { scenarioEn: 'Ask politely if the person can help.', scenarioAr: 'اسأل بأدب لو يقدر يساعدك.', cueNl: 'Zou u mij ...?', sampleAnswer: 'Zou u mij kunnen helpen?', keywords: ['zou', 'kunnen'] },
      { scenarioEn: 'Say you do not feel well.', scenarioAr: 'قول إنك مش حاسس إنك كويس.', cueNl: 'Ik voel me ...', sampleAnswer: 'Ik voel me niet zo goed.', keywords: ['voel', 'me'] },
    ],
  },
};
