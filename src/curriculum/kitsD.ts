// Offline content kits D: daily life (housing/work/health), particles, verb clusters, fast-speech contractions.
import { c, chk, tok, type Kit } from './kitTypes';

export const KIT_DAILY_LIFE: Kit = {
  concepts: [
    c(
      'BIJ DE HUISARTS',
      'Klachten en advies',
      'Zeg wat je hebt: Ik heb koorts, hoofdpijn of buikpijn. De dokter zegt: U moet uitrusten en veel water drinken.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik heb pijn op mijn hoofd.', right: 'Ik heb hoofdpijn.' },
          { wrong: 'Ik voel mij niet lekker.', right: 'Ik voel me niet lekker.' },
          { wrong: 'Ik ben ziek sinds drie dagen.', right: 'Ik ben al drie dagen ziek.' },
        ],
      },
      { check: chk('Wat zeg je tegen de dokter?', ['Ik heb al drie dagen koorts.', 'Ik ben drie dagen koorts.'], 0) },
    ),
    c(
      'WONEN & WERK',
      'Huren, werken, regelen',
      'Woorden die je vaak hoort: de huur, de huurbaas, de rekening, de afspraak, de collega, het salaris. Gebruik ze in korte zinnen.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Ik huur', color: 'purple' },
          { label: 'een appartement', color: 'plain' },
          { label: 'in Utrecht', color: 'sky' },
        ],
        example: 'Ik huur een appartement in Utrecht.',
        exampleEn: 'I rent an apartment in Utrecht.',
        note: 'de huurbaas verhuurt het huis.',
      },
      { check: chk('Wie verhuurt het huis?', ['de huurbaas', 'de huisarts', 'de collega'], 0) },
    ),
  ],
  reading: {
    title: 'Een afspraak bij de huisarts',
    text: 'Mijn huurbaas belde gisteren dat de verwarming niet werkt. Het is koud in huis en ik voel me niet lekker. Vandaag maak ik een afspraak bij de huisarts, want ik heb al drie dagen koorts. De assistente zegt dat ik morgen om tien uur kan komen. Op mijn werk heb ik uitgelegd dat ik ziek ben. Mijn collega neemt mijn taken over. Hopelijk voel ik me snel beter.',
    vocab: [
      { nl: 'verwarming', en: 'heating', ar: 'التدفئة — ڤِرْڤَارْمِينْخ', article: 'de' },
      { nl: 'assistente', en: 'assistant', ar: 'مساعدة — آسِيسْتِنْتِ', article: 'de' },
      { nl: 'taken overnemen', en: 'to take over tasks', ar: 'ياخد مهامك بدالك' },
      { nl: 'hopelijk', en: 'hopefully', ar: 'يا رب — هُوبِلِك' },
    ],
    gistQuestion: { question: 'Waarom maakt de schrijver een afspraak bij de huisarts?', answer: 'Vandaag maak ik een afspraak bij de huisarts, want ik heb al drie dagen koorts.' },
    checks: [{ before: 'Vandaag maak ik een afspraak bij de huisarts,', after: 'ik heb al drie dagen koorts.', options: ['want', 'omdat', 'dus'], answer: 'want' }],
  },
  listening: {
    title: 'Bij de huisarts',
    script: [
      { speaker: 'A', text: 'Goedemorgen, wat zijn uw klachten?', translation: 'Good morning, what are your symptoms?' },
      { speaker: 'B', text: 'Ik voel me niet lekker en ik heb sinds gisteren koorts.', translation: 'I do not feel well and I have had a fever since yesterday.' },
      { speaker: 'A', text: 'Heeft u ook hoofdpijn?', translation: 'Do you also have a headache?' },
      { speaker: 'B', text: 'Ja, een beetje. En ik ben heel moe.', translation: 'Yes, a little. And I am very tired.' },
      { speaker: 'A', text: 'U heeft waarschijnlijk griep. Blijf thuis en drink veel water.', translation: 'You probably have the flu. Stay home and drink a lot of water.' },
    ],
    gistQuestion: { question: 'Wat heeft de patiënt waarschijnlijk?', options: ['Griep', 'Een gebroken been', 'Alleen hoofdpijn'], answerIndex: 0 },
    dictation: { audioText: 'Ik voel me niet lekker.', hint: 'Zeg dat je je niet lekker voelt.', translation: 'I do not feel well.' },
  },
  writing: {
    surgery: { translation: 'I have made an appointment with the doctor.', brokenTokens: ['een', 'Ik', 'gemaakt.', 'heb', 'afspraak', 'bij', 'de', 'huisarts'], correctOrder: ['Ik', 'heb', 'een', 'afspraak', 'bij', 'de', 'huisarts', 'gemaakt.'], hint: 'Voltooid deelwoord achteraan.' },
    translations: [
      { promptEn: 'I am looking for a house with a garden.', promptAr: 'بدور على بيت فيه جنينة.', answer: 'Ik zoek een huis met een tuin.' },
      { promptEn: 'I have had a headache since yesterday.', promptAr: 'عندي صداع من إمبارح.', answer: 'Ik heb sinds gisteren hoofdpijn.' },
    ],
    freeWrite: {
      promptEn: 'Write 2-3 sentences: describe a health problem and make an appointment.',
      promptAr: 'اكتب ٢-٣ جمل: اوصف مشكلة صحية وحدد موعد.',
      minSentences: 2,
      sample: 'Ik voel me niet lekker en ik heb koorts. Daarom maak ik een afspraak bij de huisarts. Ik hoop dat ik morgen beter ben.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Ik voel me niet lekker.', translation: 'I do not feel well.' },
      { text: 'Ik wil graag een afspraak maken bij de huisarts.', translation: 'I would like to make an appointment with the doctor.' },
      { text: 'Ik heb al drie dagen koorts.', translation: 'I have had a fever for three days.' },
    ],
    recall: [
      { scenarioEn: 'Say you want to make an appointment with the doctor.', scenarioAr: 'قول إنك عايز تحدد موعد مع الدكتور.', cueNl: 'Ik wil graag ...', sampleAnswer: 'Ik wil graag een afspraak maken bij de huisarts.', keywords: ['afspraak', 'huisarts'] },
      { scenarioEn: 'Explain you have a headache.', scenarioAr: 'قول إن عندك صداع.', cueNl: 'Ik heb ...', sampleAnswer: 'Ik heb hoofdpijn.', keywords: ['hoofdpijn'] },
    ],
  },
};

export const KIT_PARTICLES: Kit = {
  concepts: [
    c(
      'MODALE PARTIKELS',
      'Kleine woorden, grote toon',
      'Partikels als even, gewoon, toch en wel veranderen de toon, niet de feiten. "Kom je even langs?" klinkt vriendelijk en informeel.',
      {
        type: 'token_sentence',
        tokens: [tok(1, 'Kom', { color: 'emerald' }), tok(2, 'je'), tok(3, 'gezellig'), tok(4, 'even', { color: 'teal', role: 'particle' }), tok(5, 'langs?', { color: 'purple' })],
        translation: 'Will you come by for a bit?',
      },
      { check: chk('Welke zin klinkt vriendelijk en informeel?', ['Kom je even langs?', 'Kom je langs.'], 0) },
    ),
    c(
      'WEL / TOCH / EENS / MAAR',
      'Wat elk partikel doet',
      'Wel = toegeven, toch = bevestiging zoeken, even = kort en zacht, maar = zacht bevel of geruststelling, gewoon = zonder poespas.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik begrijp het niet wel.', right: 'Ik begrijp het toch niet.' },
          { wrong: 'Zeg het toch maar eens even.', right: 'Zeg het maar eens.' },
          { wrong: 'Dat is waar wel.', right: 'Dat is wel waar, maar het is duur.' },
        ],
      },
      { check: chk('Wat past? "Ik heb geen tijd, ___?" (je zoekt bevestiging)', ['toch', 'wel'], 0) },
    ),
  ],
  reading: {
    title: 'Een berichtje van Mo',
    text: 'Hé Sam, alles goed? Ik wilde je even vragen of je zin hebt om zaterdag te komen. We gaan gewoon bij mij thuis eten, niks speciaals. Mijn zus komt ook, gezellig toch? Ze neemt haar bekende lasagne mee. Je blijft toch wel slapen? Ik heb een logeerkamer voor je. Laat het me gewoon even weten. Groetjes, Mo',
    vocab: [
      { nl: 'speciaals', en: 'special (thing)', ar: 'حاجة خاصة — سْبِيشَالْس' },
      { nl: 'logeerkamer', en: 'guest room', ar: 'أوضة الضيوف — لُوخِيرْكَامِر', article: 'de' },
      { nl: 'gewoon', en: 'just / simply', ar: 'عادي / ببساطة — خِڤُون' },
      { nl: 'niks', en: 'nothing', ar: 'ولا حاجة — نِكْس' },
    ],
    gistQuestion: { question: 'Wat wil Mo van Sam weten?', answer: 'Ik wilde je even vragen of je zin hebt om zaterdag te komen.' },
    checks: [{ before: 'We gaan gewoon bij mij thuis eten,', after: 'speciaals.', options: ['niks', 'niets', 'niet'], answer: 'niks' }],
  },
  listening: {
    title: 'In de trein',
    script: [
      { speaker: 'A', text: 'Pardon, is deze stoel vrij?', translation: 'Excuse me, is this seat free?' },
      { speaker: 'B', text: 'Ja hoor, ga uw gang.', translation: 'Yes, of course, go ahead.' },
      { speaker: 'A', text: 'Dank u. Het is toch wel druk vandaag, hè?', translation: 'Thank you. It is quite busy today, right?' },
      { speaker: 'B', text: 'Ja, het is altijd druk op maandag. Maar over tien minuten zijn we er.', translation: 'Yes, it is always busy on Monday. But in ten minutes we are there.' },
    ],
    gistQuestion: { question: 'Wat zegt de reiziger over de trein?', options: ['Dat het druk is', 'Dat het stil is', 'Dat de trein vertraging heeft'], answerIndex: 0 },
    dictation: { audioText: 'Het is toch wel druk vandaag.', hint: 'Let op de partikels toch en wel.', translation: 'It is quite busy today.' },
  },
  writing: {
    surgery: { translation: 'Will you come by for a bit? (casual)', brokenTokens: ['langs?', 'Kom', 'even', 'je', 'gezellig'], correctOrder: ['Kom', 'je', 'gezellig', 'even', 'langs?'], hint: 'Partikel "even" staat voor "langs".' },
    translations: [
      { promptEn: 'Just tell me. (soft)', promptAr: 'قولي بس.', answer: 'Zeg het maar.' },
      { promptEn: 'You know that, right?', promptAr: 'إنت عارف كده برضه، مش كده؟', answer: 'Je weet dat toch?' },
    ],
    freeWrite: {
      promptEn: 'Write 2 short messages to a friend using even, gewoon, toch.',
      promptAr: 'اكتب رسالتين قصار لصاحبك مستخدماً even وgewoon وtoch.',
      minSentences: 2,
      sample: 'Kom je zaterdag even langs? We eten gewoon thuis. Je blijft toch wel slapen?',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Kom je gezellig even langs?', translation: 'Will you come by for a bit?' },
      { text: 'Zeg het maar eens.', translation: 'Go on, just tell me.' },
      { text: 'Je blijft toch wel slapen?', translation: 'You are staying the night, right?' },
    ],
    recall: [
      { scenarioEn: 'Invite a friend casually (use even).', scenarioAr: 'اعزم صاحبك بشكل عادي (استخدم even).', cueNl: 'Kom je even ...?', sampleAnswer: 'Kom je even langs?', keywords: ['even', 'langs'] },
      { scenarioEn: 'Say it is just a simple dinner (use gewoon).', scenarioAr: 'قول إنه عشاء عادي (استخدم gewoon).', cueNl: 'We eten gewoon ...', sampleAnswer: 'We eten gewoon bij mij thuis.', keywords: ['gewoon'] },
    ],
  },
};

export const KIT_CLUSTERS: Kit = {
  concepts: [
    c(
      'WERKWOORDCLUSTERS',
      'Had moeten zeggen',
      'In een cluster staat het voltooid deelwoord vooraan en de infinitieven achteraan: Ik had het moeten zeggen.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Ik', color: 'blue' },
          { label: 'had', color: 'emerald' },
          { label: 'het', color: 'plain' },
          { label: 'moeten', color: 'purple' },
          { label: 'zeggen', color: 'purple' },
        ],
        example: 'Ik had het moeten zeggen.',
        exampleEn: 'I should have said it.',
      },
      { check: chk('Wat is goed?', ['Ik had het moeten zeggen.', 'Ik had moeten het zeggen.'], 0) },
    ),
    c(
      'DUBBELE INFINITIEF',
      'Heeft niet kunnen komen',
      'Bij hebben + modaal + infinitief krijg je twee infinitieven: Hij heeft niet kunnen komen (niet "gekund").',
      {
        type: 'token_sentence',
        tokens: [tok(1, 'Hij'), tok(2, 'heeft', { color: 'emerald' }), tok(3, 'niet', { color: 'rose' }), tok(4, 'kunnen', { color: 'purple' }), tok(5, 'komen.', { color: 'purple' })],
        arcs: [{ from: 3, to: 4, label: 'kunnen + komen' }],
        translation: 'He could not come.',
      },
      { check: chk('Wat is goed?', ['Zij heeft niet willen komen.', 'Zij heeft niet komen willen.'], 0) },
    ),
  ],
  reading: {
    title: 'Had ik maar...',
    text: 'Ik had gisteren beter moeten opletten. Ik heb mijn sleutels thuis laten liggen en daardoor heb ik niet binnen kunnen komen. Mijn buurvrouw heeft me moeten helpen. Zij heeft de slotenmaker moeten bellen. Ik zou eigenlijk een reservesleutel bij haar hebben moeten achterlaten. Volgende keer zal ik dat zeker doen. Hopelijk heeft de slotenmaker niet te veel gekost.',
    vocab: [
      { nl: 'opletten', en: 'to pay attention', ar: 'تخد بالك — أُوبْلِتِن' },
      { nl: 'slotenmaker', en: 'locksmith', ar: 'حداد — سْلُوتِنْمَاكِر', article: 'de' },
      { nl: 'reservesleutel', en: 'spare key', ar: 'مفتاح احتياطي — رِيزِرْڤِسْلُوتِل', article: 'de' },
      { nl: 'achterlaten', en: 'to leave behind', ar: 'تسيب — آخْتَرْلَاتِن' },
    ],
    gistQuestion: { question: 'Waarom kon de schrijver niet binnenkomen?', answer: 'Ik heb mijn sleutels thuis laten liggen en daardoor heb ik niet binnen kunnen komen.' },
    checks: [{ before: 'Mijn buurvrouw heeft me', after: 'helpen.', options: ['moeten', 'moet', 'moest'], answer: 'moeten' }],
  },
  listening: {
    title: 'Op kantoor',
    script: [
      { speaker: 'A', text: 'Waarom is het verslag nog niet klaar?', translation: 'Why is the report not finished yet?' },
      { speaker: 'B', text: 'Sorry, ik heb het gisteren niet kunnen afmaken.', translation: 'Sorry, I could not finish it yesterday.' },
      { speaker: 'A', text: 'Je had het eerder moeten zeggen. Dan had ik je kunnen helpen.', translation: 'You should have said so earlier. Then I could have helped you.' },
      { speaker: 'B', text: 'Ik zal het vandaag zeker afmaken.', translation: 'I will definitely finish it today.' },
    ],
    gistQuestion: { question: 'Waarom is het verslag niet klaar?', options: ['De spreker kon het niet afmaken', 'De spreker was ziek', 'De baas vergat het'], answerIndex: 0 },
    dictation: { audioText: 'Ik heb het niet kunnen afmaken.', hint: 'Cluster: hebben + kunnen + infinitief.', translation: 'I could not finish it.' },
  },
  writing: {
    surgery: { translation: 'I should have said it.', brokenTokens: ['het', 'moeten', 'Ik', 'had', 'zeggen.'], correctOrder: ['Ik', 'had', 'het', 'moeten', 'zeggen.'], hint: 'had + object + moeten + infinitief.' },
    translations: [
      { promptEn: 'I should have called you.', promptAr: 'كان المفروض أتصل بيك.', answer: 'Ik had je moeten bellen.' },
      { promptEn: 'He could not come.', promptAr: 'مكانش قدر يجي.', answer: 'Hij heeft niet kunnen komen.' },
    ],
    freeWrite: {
      promptEn: 'Write 2 sentences about something you should have done (had moeten).',
      promptAr: 'اكتب جملتين عن حاجة كان المفروض تعملها (had moeten).',
      minSentences: 2,
      sample: 'Ik had mijn huiswerk eerder moeten maken. Ik had ook mijn moeder moeten bellen.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Ik had het moeten zeggen.', translation: 'I should have said it.' },
      { text: 'Hij heeft niet kunnen komen.', translation: 'He could not come.' },
      { text: 'Ik had je moeten bellen.', translation: 'I should have called you.' },
    ],
    recall: [
      { scenarioEn: 'Say you should have called.', scenarioAr: 'قول كان المفروض تتصل.', cueNl: 'Ik had je ...', sampleAnswer: 'Ik had je moeten bellen.', keywords: ['had', 'moeten'] },
      { scenarioEn: 'Say you could not come yesterday.', scenarioAr: 'قول مكانش ينفع تيجي إمبارح.', cueNl: 'Ik heb gisteren niet ...', sampleAnswer: 'Ik heb gisteren niet kunnen komen.', keywords: ['kunnen', 'komen'] },
    ],
  },
};

export const KIT_CONTRACTIONS: Kit = {
  concepts: [
    c(
      'SPREEKTAAL',
      'Kortere woorden in series',
      'In spreektaal worden woorden korter: het → \'t, er → d\'r, eens → \'s, even → effe. Je hoort ze vaak in Nederlandse series.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik heb het gedaan. (heel netjes)', right: "Ik heb 't gedaan." },
          { wrong: 'Wat denk je erover? (netjes)', right: "Wat dacht je d'rvan?" },
          { wrong: 'Het is even klaar. (netjes)', right: 'Het is effe klaar.' },
        ],
      },
      { check: chk("Wat betekent 'Wat dacht je d'rvan?'", ['Wat denk je ervan?', 'Wat doe je ervan?'], 0) },
    ),
    c(
      'BROKJES',
      '\'k heb, \'t, effe, zeg maar',
      'Leer deze brokjes als één geluid: \'k heb = ik heb, \'t = het, effe = even, zeg maar = als het ware, d\'r = er.',
      {
        type: 'formula_pills',
        pills: [
          { label: "'k heb", color: 'purple' },
          { label: "'t", color: 'teal' },
          { label: 'effe', color: 'blue' },
          { label: 'zeg maar', color: 'plain' },
        ],
        example: "Ik heb 't effe gedaan, zeg maar.",
        exampleEn: 'I just did it, sort of.',
      },
      { check: chk('Wat betekent "effe"?', ['even', 'eens', 'erg'], 0) },
    ),
  ],
  reading: {
    title: 'Brugklas: de eerste dag',
    text: 'Hé, ben jij nieuw hier? Ja, ik kom uit Utrecht, maar mijn ouders komen uit Egypte. \'k Heb gehoord dat je uit Egypte komt, toch? Cool, dan snap je vast al wat Nederlands. Een beetje, maar ik moet nog veel leren, zeg maar. Geen zorgen, \'t komt goed. Kom, ik neem je effe mee door de school. M\'n vrienden zijn ook aardig, hoor.',
    vocab: [
      { nl: 'brugklas', en: 'first year of secondary school', ar: 'أولى إعدادي — بْرُخْكْلَاس', article: 'de' },
      { nl: 'snappen', en: 'to get / understand (informal)', ar: 'تفهم — سْنَبِن' },
      { nl: 'zorgen', en: 'worries', ar: 'قلق — زُورْخِن' },
      { nl: 'ouders', en: 'parents', ar: 'الوالدين — أَوْدِرْس' },
    ],
    gistQuestion: { question: 'Waar komen de ouders van de nieuwe leerling vandaan?', answer: 'Ja, ik kom uit Utrecht, maar mijn ouders komen uit Egypte.' },
    checks: [{ before: "Geen zorgen, 't komt", after: '.', options: ['goed', 'effe', 'zeg maar'], answer: 'goed' }],
  },
  listening: {
    title: 'Op straat (spreektaal)',
    script: [
      { speaker: 'A', text: "Hé, heb jij 't al gehoord?", translation: 'Hey, have you heard it already?' },
      { speaker: 'B', text: 'Nee, wat dan?', translation: 'No, what then?' },
      { speaker: 'A', text: "'t Feest begint om acht uur, maar 't is effe veranderd.", translation: 'The party starts at eight, but it has changed.' },
      { speaker: 'B', text: "Oh, waar is 't nu?", translation: 'Oh, where is it now?' },
      { speaker: 'A', text: 'Bij mij thuis, zeg maar. Kom je ook?', translation: 'At my place, sort of. Are you coming too?' },
    ],
    gistQuestion: { question: 'Wat is er veranderd?', options: ['De locatie van het feest', 'De tijd van het feest', 'De datum van het feest'], answerIndex: 0 },
    dictation: { audioText: "Ik heb 't effe gedaan.", hint: 'Korte vormen in spreektaal.', translation: 'I just did it.' },
  },
  writing: {
    surgery: { translation: 'I just did it.', brokenTokens: ["'t", 'Ik', 'heb', 'effe', 'gedaan.'], correctOrder: ['Ik', 'heb', "'t", 'effe', 'gedaan.'], hint: "Ik heb + 't + effe + gedaan." },
    translations: [
      { promptEn: 'I have done it, sort of.', promptAr: 'عملته يعني، كده يعني.', answer: "Ik heb 't gedaan, zeg maar." },
      { promptEn: 'What do you think of it?', promptAr: 'إيه رأيك فيه؟', answer: "Wat dacht je d'rvan?" },
    ],
    freeWrite: {
      promptEn: "Write 2 short informal chat messages to a classmate (use 't, effe, zeg maar).",
      promptAr: 'اكتب رسالتين قصار لزميلك بالعامية.',
      minSentences: 2,
      sample: "Hé, heb jij 't boek al? Ik heb 't effe nodig, zeg maar.",
    },
  },
  speaking: {
    shadowing: [
      { text: "Ik heb 't effe gedaan.", translation: 'I just did it.' },
      { text: "Wat dacht je d'rvan?", translation: 'What do you think of it?' },
      { text: "'t Komt goed, zeg maar.", translation: 'It will be fine, you know.' },
    ],
    recall: [
      { scenarioEn: 'Invite a classmate casually: it is cosy for a bit.', scenarioAr: 'اعزم زميلك بشكل ودي: الجو حلو شوية.', cueNl: "'t Is effe ...", sampleAnswer: "'t Is effe gezellig bij mij thuis.", keywords: ['effe'] },
      { scenarioEn: 'Ask what someone thinks of it.', scenarioAr: 'اسأل رأيه فيه.', cueNl: 'Wat dacht je ...?', sampleAnswer: "Wat dacht je d'rvan?", keywords: ["d'rvan"] },
    ],
  },
};
