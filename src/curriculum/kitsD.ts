// Offline content kits D: daily life (housing/work/health), particles, verb clusters, fast-speech contractions.
import { c, chk, tok, type Kit } from './kitTypes';

export const KIT_DAILY_LIFE: Kit = {
  concepts: [
    c(
      'AT THE DOCTOR',
      'Symptoms and advice',
      'Say what you have: Ik heb koorts, hoofdpijn of buikpijn. De dokter zegt: U moet uitrusten en veel water drinken.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik heb pijn op mijn hoofd.', right: 'Ik heb hoofdpijn.' },
          { wrong: 'Ik voel niet lekker.', right: 'Ik voel me niet lekker.' },
          { wrong: 'Ik heb koorts sinds drie dagen.', right: 'Ik heb al drie dagen koorts.' },
        ],
      },
      { check: chk('Wat zeg je tegen de dokter?', ['Ik heb al drie dagen koorts.', 'Ik ben drie dagen koorts.'], 0) },
    ),
    c(
      'HOME & WORK',
      'Huren, werken, regelen',
      'Words you hear often: de huur, de huurbaas, de rekening, de afspraak, de collega, het salaris. Use them in short sentences.',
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
      { nl: 'verwarming', en: 'heating', ar: 'Sounds like vur-VAR-ming (v = sounds like "f")', article: 'de' },
      { nl: 'assistente', en: 'assistant', ar: 'Sounds like a-sis-TEN-tuh', article: 'de' },
      { nl: 'taken overnemen', en: 'to take over tasks', ar: 'Sounds like TAH-kun OH-vur-nay-mun' },
      { nl: 'hopelijk', en: 'hopefully', ar: 'Sounds like HOH-puh-luk' },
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
    dictation: { audioText: 'Ik voel me niet lekker.', hint: 'Say that you don\'t feel well.', translation: 'I do not feel well.' },
  },
  writing: {
    surgery: { translation: 'I have made an appointment with the doctor.', brokenTokens: ['een', 'Ik', 'gemaakt.', 'heb', 'afspraak', 'bij', 'de', 'huisarts'], correctOrder: ['Ik', 'heb', 'een', 'afspraak', 'bij', 'de', 'huisarts', 'gemaakt.'], hint: 'Past participle at the end.' },
    translations: [
      { promptEn: 'I am looking for a house with a garden.', promptAr: 'I am looking for a house with a garden.', answer: 'Ik zoek een huis met een tuin.' },
      { promptEn: 'I have had a headache since yesterday.', promptAr: 'I\'ve had a headache since yesterday.', answer: 'Ik heb sinds gisteren hoofdpijn.' },
    ],
    freeWrite: {
      promptEn: 'Write 2-3 sentences: describe a health problem and make an appointment.',
      promptAr: 'Write 2-3 sentences: describe a health problem and schedule an appointment.',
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
      { scenarioEn: 'Say you want to make an appointment with the doctor.', scenarioAr: 'Say you want to make an appointment with the doctor.', cueNl: 'Ik wil graag ...', sampleAnswer: 'Ik wil graag een afspraak maken bij de huisarts.', keywords: ['afspraak', 'huisarts'] },
      { scenarioEn: 'Explain you have a headache.', scenarioAr: 'Say you have a headache.', cueNl: 'Ik heb ...', sampleAnswer: 'Ik heb hoofdpijn.', keywords: ['hoofdpijn'] },
    ],
  },
};

export const KIT_PARTICLES: Kit = {
  concepts: [
    c(
      'MODAL PARTICLES',
      'Small words, big tone',
      'Particles like even, gewoon, toch and wel change the tone, not the facts. "Kom je even langs?" sounds friendly and informal.',
      {
        type: 'token_sentence',
        tokens: [tok(1, 'Kom', { color: 'emerald' }), tok(2, 'je'), tok(3, 'gezellig'), tok(4, 'even', { color: 'teal', role: 'particle' }), tok(5, 'langs?', { color: 'purple' })],
        translation: 'Will you come by for a bit?',
      },
      { check: chk('Welke zin klinkt vriendelijk en informeel?', ['Kom je even langs?', 'Kom je langs.'], 0) },
    ),
    c(
      'WEL / TOCH / EENS / MAAR',
      'What each particle does',
      'Wel = admitting, toch = seeking confirmation, even = briefly and softly, maar = soft command or reassurance, gewoon = no-nonsense.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik begrijp het niet wel.', right: 'Ik begrijp het toch niet.' },
          { wrong: 'Zeg het toch maar eens even.', right: 'Zeg het maar eens.' },
          { wrong: 'Dat is waar wel.', right: 'Dat is wel waar, maar het is duur.' },
        ],
      },
      { check: chk('Wat past? "Je komt morgen, ___?" (je zoekt bevestiging)', ['toch', 'wel'], 0) },
    ),
  ],
  reading: {
    title: 'Een berichtje van Mo',
    text: 'Hé Sam, alles goed? Ik wilde je even vragen of je zin hebt om zaterdag te komen. We gaan gewoon bij mij thuis eten, niks speciaals. Mijn zus komt ook, gezellig toch? Ze neemt haar bekende lasagne mee. Je blijft toch wel slapen? Ik heb een logeerkamer voor je. Laat het me gewoon even weten. Groetjes, Mo',
    vocab: [
      { nl: 'speciaals', en: 'special (thing)', ar: 'Sounds like spay-SHAHLS' },
      { nl: 'logeerkamer', en: 'guest room', ar: 'Sounds like loh-GAYR-kah-mur', article: 'de' },
      { nl: 'gewoon', en: 'just / simply', ar: 'Sounds like khuh-WOHN (g = throaty "kh")' },
      { nl: 'niks', en: 'nothing', ar: 'Sounds like NIKS' },
    ],
    gistQuestion: { question: 'Wat wil Mo als eerste van Sam weten?', answer: 'Ik wilde je even vragen of je zin hebt om zaterdag te komen.' },
    checks: [{ before: 'We gaan gewoon bij mij thuis eten,', after: 'speciaals.', options: ['niks', 'niet', 'geen'], answer: 'niks' }],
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
    dictation: { audioText: 'Het is toch wel druk vandaag.', hint: 'Pay attention to the particles toch and wel.', translation: 'It is quite busy today.' },
  },
  writing: {
    surgery: { translation: 'Will you come by for a bit? (casual)', brokenTokens: ['langs?', 'Kom', 'even', 'je', 'gezellig'], correctOrder: ['Kom', 'je', 'gezellig', 'even', 'langs?'], hint: 'The particle "even" comes before "langs".' },
    translations: [
      { promptEn: 'Just tell me. (soft)', promptAr: 'Just tell me.', answer: 'Zeg het maar.' },
      { promptEn: 'You know that, right?', promptAr: 'You know that too, right?', answer: 'Je weet dat toch?' },
    ],
    freeWrite: {
      promptEn: 'Write 2 short messages to a friend using even, gewoon, toch.',
      promptAr: 'Write two short messages to your friend using even, gewoon, and toch.',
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
      { scenarioEn: 'Invite a friend casually (use even).', scenarioAr: 'Invite your friend casually (use even).', cueNl: 'Kom je even ...?', sampleAnswer: 'Kom je even langs?', keywords: ['even', 'langs'] },
      { scenarioEn: 'Say it is just a simple dinner (use gewoon).', scenarioAr: 'Say it\'s a casual dinner (use gewoon).', cueNl: 'We eten gewoon ...', sampleAnswer: 'We eten gewoon bij mij thuis.', keywords: ['gewoon'] },
    ],
  },
};

export const KIT_CLUSTERS: Kit = {
  concepts: [
    c(
      'VERB CLUSTERS',
      'Had moeten zeggen',
      'With had or heeft in position 2, the other verbs go to the end as one cluster: the modal infinitive (moeten, kunnen, willen) comes before the main infinitive (zeggen, komen). Ik had het moeten zeggen.',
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
      'DOUBLE INFINITIVE',
      'Heeft niet kunnen komen',
      'With hebben + modal + infinitive you get two infinitives: Hij heeft niet kunnen komen (not "gekund").',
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
      { nl: 'opletten', en: 'to pay attention', ar: 'Sounds like OP-let-un' },
      { nl: 'slotenmaker', en: 'locksmith', ar: 'Sounds like SLOH-tun-mah-kur', article: 'de' },
      { nl: 'reservesleutel', en: 'spare key', ar: 'Sounds like ray-ZER-vuh-SLUH-tul (eu = /øː/, like French "peu", not "tu")', article: 'de' },
      { nl: 'achterlaten', en: 'to leave behind', ar: 'Sounds like AKH-tur-lah-tun (ch = throaty "kh")' },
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
    dictation: { audioText: 'Ik heb het niet kunnen afmaken.', hint: 'Cluster: hebben + kunnen + infinitive.', translation: 'I could not finish it.' },
  },
  writing: {
    surgery: { translation: 'I should have said it.', brokenTokens: ['het', 'moeten', 'Ik', 'had', 'zeggen.'], correctOrder: ['Ik', 'had', 'het', 'moeten', 'zeggen.'], hint: 'had + object + moeten + infinitive.' },
    translations: [
      { promptEn: 'I should have called you.', promptAr: 'I should have called you.', answer: 'Ik had je moeten bellen.' },
      { promptEn: 'He could not come.', promptAr: 'He couldn\'t come.', answer: 'Hij heeft niet kunnen komen.' },
    ],
    freeWrite: {
      promptEn: 'Write 2 sentences about something you should have done (had moeten).',
      promptAr: 'Write two sentences about something you should have done (had moeten).',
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
      { scenarioEn: 'Say you should have called.', scenarioAr: 'Say you should have called.', cueNl: 'Ik had je ...', sampleAnswer: 'Ik had je moeten bellen.', keywords: ['had', 'moeten'] },
      { scenarioEn: 'Say you could not come yesterday.', scenarioAr: 'Say that you could not come yesterday.', cueNl: 'Ik heb gisteren niet ...', sampleAnswer: 'Ik heb gisteren niet kunnen komen.', keywords: ['kunnen', 'komen'] },
    ],
  },
};

export const KIT_CONTRACTIONS: Kit = {
  concepts: [
    c(
      'SPOKEN LANGUAGE',
      'Shorter words in a row',
      'In spoken language, words become shorter: het → \'t, er → d\'r, eens → \'s, even → effe. You hear them often in Dutch series.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik heb het gedaan. (heel netjes)', right: "Ik heb 't gedaan." },
          { wrong: 'Wat denk je ervan? (netjes)', right: "Wat dacht je d'rvan?" },
          { wrong: 'Het is even klaar. (netjes)', right: 'Het is effe klaar.' },
        ],
      },
      { check: chk("Wat betekent 'Wat dacht je d'rvan?'", ['Wat denk je ervan?', 'Wat doe je ervan?'], 0) },
    ),
    c(
      'CHUNKS',
      '\'k heb, \'t, effe, zeg maar',
      'Learn these chunks as a single sound: \'k heb = ik heb, \'t = het, effe = even, zeg maar = als het ware, d\'r = er.',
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
      { nl: 'brugklas', en: 'first year of secondary school', ar: 'Sounds like BRUKH-klas (g = throaty "kh")', article: 'de' },
      { nl: 'snappen', en: 'to get / understand (informal)', ar: 'Sounds like SNAP-un' },
      { nl: 'zorgen', en: 'worries', ar: 'Sounds like ZOR-khun (g = throaty "kh")' },
      { nl: 'ouders', en: 'parents', ar: 'Sounds like OW-durs' },
    ],
    gistQuestion: { question: 'Waar komen de ouders van de nieuwe leerling vandaan?', answer: 'Ja, ik kom uit Utrecht, maar mijn ouders komen uit Egypte.' },
    checks: [{ before: "Geen zorgen, 't komt", after: '.', options: ['goed', 'effe', 'zeg maar'], answer: 'goed' }],
  },
  listening: {
    title: 'Op straat (spreektaal)',
    script: [
      { speaker: 'A', text: "Hé, heb jij 't al gehoord?", translation: 'Hey, have you heard it already?' },
      { speaker: 'B', text: 'Nee, wat dan?', translation: 'No, what then?' },
      { speaker: 'A', text: "'t Feest begint om acht uur, maar 't is ergens anders.", translation: 'The party starts at eight, but it is somewhere else.' },
      { speaker: 'B', text: "Oh, waar is 't nu?", translation: 'Oh, where is it now?' },
      { speaker: 'A', text: 'Bij mij thuis, zeg maar. Kom je ook?', translation: 'At my place, sort of. Are you coming too?' },
    ],
    gistQuestion: { question: 'Wat is er veranderd?', options: ['De locatie van het feest', 'De tijd van het feest', 'De datum van het feest'], answerIndex: 0 },
    dictation: { audioText: "Ik heb 't effe gedaan.", hint: 'Short forms in spoken language.', translation: 'I just did it.' },
  },
  writing: {
    surgery: { translation: 'I just did it.', brokenTokens: ["'t", 'Ik', 'heb', 'effe', 'gedaan.'], correctOrder: ['Ik', 'heb', "'t", 'effe', 'gedaan.'], hint: "Ik heb + 't + effe + gedaan." },
    translations: [
      { promptEn: 'I have done it, sort of.', promptAr: 'I have done it, sort of.', answer: "Ik heb 't gedaan, zeg maar." },
      { promptEn: 'What do you think of it?', promptAr: 'What do you think of it?', answer: "Wat dacht je d'rvan?" },
    ],
    freeWrite: {
      promptEn: "Write 2 short informal chat messages to a classmate (use 't, effe, zeg maar).",
      promptAr: 'Write two short messages to your colleague in slang.',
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
      { scenarioEn: 'Say it is cosy at your place for a bit.', scenarioAr: 'Say that it is cosy at your place for a bit.', cueNl: "'t Is effe ...", sampleAnswer: "'t Is effe gezellig bij mij thuis.", keywords: ['effe'] },
      { scenarioEn: 'Ask what someone thinks of it.', scenarioAr: 'Ask for his opinion about it.', cueNl: 'Wat dacht je ...?', sampleAnswer: "Wat dacht je d'rvan?", keywords: ["d'rvan"] },
    ],
  },
};
