// Offline content kits E: argumentation & register, exam gauntlet, milestone review.
import { c, chk, tok, type Kit } from './kitTypes';

export const KIT_ARGUMENTATION: Kit = {
  concepts: [
    c(
      'ARGUMENTING',
      'Bovendien, daarom, desondanks',
      'Bovendien = extra argument, daarom = consequence, desondanks = contrast. Use them to make your opinion strong and clear.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Bovendien', color: 'purple' },
          { label: 'Daarom', color: 'teal' },
          { label: 'Desondanks', color: 'rose' },
        ],
        example: 'Het regent. Desondanks ga ik wandelen.',
        exampleEn: 'It is raining. Nevertheless, I am going for a walk.',
      },
      { check: chk('Welk woord past? "Het was duur. ___ was het heel goed."', ['Desondanks', 'Daarom', 'Bovendien'], 0) },
    ),
    c(
      'FORMAL & SUBORDINATE',
      'Hoewel, tenzij & u',
      'Hoewel and tenzij send the verb to the end: Hoewel het regende, gingen we wandelen. Ondanks is a preposition and takes a noun: ondanks de regen. Use "u" for older people, strangers and your boss.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Kom jij ook? (tegen je baas)', right: 'Komt u ook?' },
          { wrong: 'Zou je mij kunnen helpen? (tegen je baas)', right: 'Zou u mij kunnen helpen?' },
          { wrong: 'Hoewel het regende, we gingen wandelen.', right: 'Hoewel het regende, gingen we wandelen.' },
        ],
      },
      { check: chk('Wat is goed?', ['Hoewel het regende, gingen we wandelen.', 'Hoewel het regende, we gingen wandelen.'], 0) },
    ),
  ],
  reading: {
    title: 'Mening: werken op afstand',
    text: 'Veel bedrijven laten werknemers vaker thuiswerken. Dat heeft duidelijke voordelen. Ten eerste besparen mensen tijd en geld, omdat ze niet hoeven te reizen. Bovendien kunnen ze hun werk beter plannen. Desondanks zijn er ook nadelen: sommige mensen voelen zich alleen en missen hun collega\'s. Hoewel thuiswerken populair is, blijft het kantoor dus belangrijk. Ik ben daarom voorstander van een goede mix.',
    vocab: [
      { nl: 'voordelen', en: 'advantages', ar: 'Sounds like VOHR-day-lun' },
      { nl: 'besparen', en: 'to save', ar: 'Sounds like buh-SPAH-run' },
      { nl: 'voorstander', en: 'supporter', ar: 'Sounds like VOHR-stan-dur', article: 'de' },
      { nl: 'mix', en: 'mix', ar: 'Sounds like MIKS', article: 'de' },
    ],
    gistQuestion: { question: 'Wat vindt de schrijver de beste oplossing?', answer: 'Ik ben daarom voorstander van een goede mix.' },
    checks: [{ before: 'Bovendien kunnen ze hun werk beter plannen.', after: 'zijn er ook nadelen: sommige mensen voelen zich alleen en missen hun collega\'s.', options: ['Desondanks', 'Daarom', 'Bovendien'], answer: 'Desondanks' }],
  },
  listening: {
    title: 'Vergadering',
    script: [
      { speaker: 'A', text: 'Waarom moeten we het project uitstellen?', translation: 'Why do we have to postpone the project?' },
      { speaker: 'B', text: 'De leverancier is laat, en bovendien hebben we te weinig personeel.', translation: 'The supplier is late, and moreover we have too few staff.' },
      { speaker: 'A', text: 'Zouden we het niet kunnen inkorten?', translation: 'Could we not shorten it?' },
      { speaker: 'B', text: 'Tenzij we het budget verhogen, zie ik geen andere oplossing.', translation: 'Unless we increase the budget, I see no other solution.' },
    ],
    gistQuestion: { question: 'Waarom moet het project uitgesteld worden?', options: ['De leverancier is laat en er is te weinig personeel', 'Het budget is te hoog', 'De klant wil het niet'], answerIndex: 0 },
    dictation: { audioText: 'Tenzij we het budget verhogen, zie ik geen andere oplossing.', hint: 'Tenzij + verb at the end.', translation: 'Unless we increase the budget, I see no other solution.' },
  },
  writing: {
    surgery: { translation: 'Although it rained, we went for a walk.', brokenTokens: ['gingen', 'Hoewel', 'we', 'regende,', 'wandelen.', 'het'], correctOrder: ['Hoewel', 'het', 'regende,', 'gingen', 'we', 'wandelen.'], hint: 'Hoewel + subordinate clause, then verb + subject.' },
    translations: [
      { promptEn: 'Moreover, working from home saves time.', promptAr: 'And also, working from home saves time.', answer: 'Bovendien bespaart thuiswerken tijd.' },
      { promptEn: 'Although it is expensive, I would buy it.', promptAr: 'Even though it\'s expensive, I\'ll buy it.', answer: 'Hoewel het duur is, zou ik het kopen.' },
    ],
    freeWrite: {
      promptEn: 'Write 3 sentences giving your opinion about social media. Use "bovendien" and "desondanks" or "tenzij".',
      promptAr: 'Write 3 sentences about your opinion on social media. Use bovendien, desondanks, or tenzij.',
      minSentences: 3,
      sample: 'Ik denk dat social media nuttig is. Bovendien blijf ik zo in contact met mijn familie. Desondanks probeer ik elke avond een uur zonder telefoon te zijn.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Bovendien bespaart thuiswerken tijd.', translation: 'Moreover, working from home saves time.' },
      { text: 'Hoewel het duur is, zou ik het kopen.', translation: 'Although it is expensive, I would buy it.' },
      { text: 'Desondanks zijn er ook nadelen.', translation: 'Nevertheless, there are also disadvantages.' },
    ],
    recall: [
      { scenarioEn: 'Give an extra argument about learning Dutch (bovendien).', scenarioAr: 'Give an extra reason for learning Dutch (bovendien).', cueNl: 'Bovendien ...', sampleAnswer: 'Bovendien helpt Nederlands je bij het vinden van werk.', keywords: ['bovendien'] },
      { scenarioEn: 'Give an opinion with a concession (hoewel).', scenarioAr: 'Give your opinion with a concession (hoewel).', cueNl: 'Hoewel het moeilijk is, ...', sampleAnswer: 'Hoewel het moeilijk is, vind ik Nederlands een mooie taal.', keywords: ['hoewel'] },
    ],
  },
};

export const KIT_EXAM: Kit = {
  concepts: [
    c(
      'EXAM STRATEGY',
      'Reading: read question first, then search',
      'Read the question first. Then look for keywords in the text and highlight the sentence that proves the answer. Do not translate every word.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Read the question', color: 'blue' },
          { label: 'Find keywords', color: 'teal' },
          { label: 'Mark the evidence', color: 'emerald' },
        ],
        example: 'Lees de vraag eerst, dan zoek je gericht naar het antwoord.',
        exampleEn: 'Read the question first, then look for the answer.',
      },
      { check: chk('Wat doe je eerst bij een leestekst?', ['De vraag lezen', 'Alle woorden vertalen', 'De tekst onthouden'], 0) },
    ),
    c(
      'EXAM STRATEGY',
      'Speaking: short, with an example',
      'Answer in 2-3 sentences. Use an example and finish with "dus daarom...". This makes you sound confident and clear.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Ik ben het eens, omdat...', color: 'emerald' },
          { label: 'Een voorbeeld is...', color: 'purple' },
          { label: 'Dus daarom...', color: 'teal' },
        ],
        example: 'Ik ben het eens, omdat... Een voorbeeld is... Dus daarom...',
        exampleEn: 'I agree, because... For example... So that is why...',
      },
      { check: chk('Waarmee maak je je antwoord sterker?', ['Met een voorbeeld', 'Met een lang woord', 'Met stilte'], 0) },
    ),
  ],
  reading: {
    title: 'Examentekst: Vrijwilligerswerk',
    text: 'Steeds meer mensen doen vrijwilligerswerk in hun vrije tijd. Zij werken bijvoorbeeld in een buurthuis, in het ziekenhuis of op een school. Uit onderzoek blijkt dat vrijwilligers zich gelukkiger voelen dan mensen die geen vrijwilligerswerk doen. Bovendien leren zij nieuwe mensen kennen en verbeteren zij hun taal. Toch is er ook een nadeel: sommige mensen hebben te weinig tijd en voelen zich onder druk gezet. Deskundigen adviseren daarom om niet meer dan vier uur per week te werken.',
    vocab: [
      { nl: 'vrijwilligerswerk', en: 'volunteer work', ar: 'Sounds like VRAY-vil-lih-khurs-werk (ij = "ay" in "say", g = throaty "kh", v = sounds like "f")', article: 'het' },
      { nl: 'buurthuis', en: 'community centre', ar: 'Sounds like BEWRT-hoice (uu = /yː/, like French "tu"; ui = /œy/, no English equivalent)', article: 'het' },
      { nl: 'deskundigen', en: 'experts', ar: 'Sounds like des-KUUN-duh-guh' },
      { nl: 'onder druk', en: 'under pressure', ar: 'Sounds like ON-der DRUK' },
    ],
    gistQuestion: { question: 'Wat adviseren deskundigen?', answer: 'Deskundigen adviseren daarom om niet meer dan vier uur per week te werken.' },
    checks: [{ before: 'Vrijwilligers voelen zich gelukkiger.', after: 'is er ook een nadeel.', options: ['Toch', 'Daarom', 'Bovendien'], answer: 'Toch' }],
  },
  listening: {
    title: 'Examen: luisterfragment',
    script: [
      { speaker: 'A', text: 'Goedemiddag luisteraars. Vandaag praten we over het openbaar vervoer in onze regio.', translation: 'Good afternoon listeners. Today we talk about public transport in our region.' },
      { speaker: 'B', text: 'Ja, en we hebben groot nieuws: vanaf volgende maand rijden er meer treinen op zondag.', translation: 'Yes, and we have big news: from next month more trains will run on Sunday.' },
      { speaker: 'A', text: 'Dat is goed nieuws voor reizigers, maar de prijzen gaan helaas ook omhoog.', translation: 'That is good news for travellers, but unfortunately prices are going up too.' },
      { speaker: 'B', text: 'Klopt. De maandkaart wordt vijf procent duurder.', translation: 'Correct. The monthly ticket becomes five percent more expensive.' },
    ],
    gistQuestion: { question: 'Wat is het slechte nieuws?', options: ['De prijzen van het openbaar vervoer gaan omhoog', 'Er rijden minder treinen op zondag', 'De maandkaart verdwijnt'], answerIndex: 0 },
    dictation: { audioText: 'De maandkaart wordt vijf procent duurder.', hint: 'Pay attention to the percentage.', translation: 'The monthly ticket becomes five percent more expensive.' },
  },
  writing: {
    surgery: { translation: 'It is important to practise every day.', brokenTokens: ['is', 'Het', 'belangrijk', 'om', 'te', 'oefenen.', 'elke', 'dag'], correctOrder: ['Het', 'is', 'belangrijk', 'om', 'elke', 'dag', 'te', 'oefenen.'], hint: 'om ... te + infinitive at the end.' },
    translations: [
      { promptEn: 'Although it is difficult, I want to pass the exam.', promptAr: 'Even though it\'s hard, I want to pass the exam.', answer: 'Hoewel het moeilijk is, wil ik het examen halen.', alt: ['Hoewel het moeilijk is, wil ik slagen voor het examen.'] },
      { promptEn: 'I agree with this statement, because...', promptAr: 'I agree with that because...', answer: 'Ik ben het eens met deze stelling, omdat...' },
    ],
    freeWrite: {
      promptEn: 'Write a short opinion paragraph (3-4 sentences) about learning a new language.',
      promptAr: 'Write a short paragraph (3-4 sentences) about your opinion on learning a new language.',
      minSentences: 3,
      sample: 'Ik vind dat iedereen een nieuwe taal zou moeten leren. Ten eerste opent het deuren naar andere culturen. Bovendien wordt je hoofd er fitter van. Toch kost het veel tijd, maar dat is het waard.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Ik ben het eens met deze stelling, omdat het belangrijk is.', translation: 'I agree with this statement, because it is important.' },
      { text: 'Een voorbeeld hiervan is mijn eigen ervaring.', translation: 'An example of this is my own experience.' },
      { text: 'Daarom vind ik dat iedereen moet meedoen.', translation: 'That is why I think everyone should take part.' },
    ],
    recall: [
      { scenarioEn: 'Give your opinion about working from home.', scenarioAr: 'Give your opinion on working from home.', cueNl: 'Ik vind ...', sampleAnswer: 'Ik vind thuiswerken fijn, omdat ik rustig kan werken.', keywords: ['ik vind', 'omdat'] },
      { scenarioEn: 'Disagree politely.', scenarioAr: 'Object politely.', cueNl: 'Ik ben het niet eens, ...', sampleAnswer: 'Ik ben het niet eens, omdat het niet voor iedereen werkt.', keywords: ['niet eens', 'omdat'] },
    ],
  },
};

export const KIT_REVIEW_A1: Kit = {
  concepts: [
    c(
      'REVIEW',
      'Present tense and V2',
      'The verb gets stem + t for jij, hij, zij, u (hij werkt, jij woont), and the infinitive for ik and plurals (ik werk, wij wonen). The verb stays in position 2: Vandaag werk ik thuis. Question with jij right after the verb? No -t: Werk jij vandaag?',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Vandaag ik werk thuis.', right: 'Vandaag werk ik thuis.' },
          { wrong: 'Werkt jij vandaag?', right: 'Werk jij vandaag?' },
          { wrong: 'Hij woont hier.', right: 'Hij woont hier. (correct: stem woon + t)' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Morgen ga ik naar school.', 'Morgen ik ga naar school.'], 0, 'Time first? Then verb in position 2 and subject in position 3.') },
    ),
    c(
      'REVIEW',
      'Questions, niet/geen and modals',
      'Yes/no question: verb first (Heb je tijd?). Question word first: Waar woon je? Use geen before a noun (geen geld) and niet for the rest (niet moe). After a modal, the infinitive goes to the end: Ik wil naar huis gaan.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Waar', color: 'rose' },
          { label: 'woon', color: 'emerald' },
          { label: 'je?', color: 'blue' },
        ],
        example: 'Ik wil graag naar huis gaan.',
        exampleEn: 'I would like to go home.',
      },
      { check: chk('Wat is goed?', ['Ik heb geen tijd.', 'Ik heb niet tijd.'], 0, 'Geen goes before a noun without an article.') },
    ),
  ],
  reading: {
    title: 'Klaar voor de eerste mijlpaal',
    text: 'Hoi! Ik ben Nour en ik leer nu drie weken Nederlands. Elke ochtend leer ik tien woorden en elke avond praat ik met mijn buurvrouw. Zij heet Anne en zij woont naast mij. Ik vraag haar vaak: hoe zeg je dat? Zij legt het rustig uit. Soms maak ik een fout, maar dat is niet erg. Ik heb geen tijd om te wachten: ik wil graag Nederlands spreken!',
    vocab: [
      { nl: 'mijpaal', en: 'milestone', ar: 'Sounds like MAYL-pahl', article: 'de' },
      { nl: 'buurvrouw', en: 'female neighbour', ar: 'Sounds like BUWR-vrouw (uu = /yː/, ou = "ow" in "how")', article: 'de' },
      { nl: 'uitleggen', en: 'to explain', ar: 'Sounds like OYT-lekh-un (ui = /œy/)' },
      { nl: 'fout', en: 'mistake', ar: 'Sounds like FOWT (ou = "ow" in "how")', article: 'de' },
    ],
    gistQuestion: { question: 'Met wie praat Nour elke avond?', answer: 'Elke avond praat ik met mijn buurvrouw.' },
    checks: [
      { before: 'Ik heb geen tijd', after: 'te wachten.', options: ['om', 'te', 'voor'], answer: 'om' },
      { before: 'Zij heet Anne en zij', after: 'naast mij.', options: ['woont', 'woon', 'wonen'], answer: 'woont' },
    ],
  },
  listening: {
    title: 'Op het strand',
    script: [
      { speaker: 'A', text: 'Hallo! Jij bent zeker nieuw in de buurt?', translation: 'Hello! You must be new in the neighbourhood?' },
      { speaker: 'B', text: 'Ja, ik heet Nour. Ik woon hier sinds vorige week.', translation: 'Yes, I am Nour. I have lived here since last week.' },
      { speaker: 'A', text: 'Welkom! Heb je al buren ontmoet?', translation: 'Welcome! Have you met neighbours yet?' },
      { speaker: 'B', text: 'Ja, Anne naast mij. Zij praat elke avond met mij.', translation: 'Yes, Anne next to me. She talks with me every evening.' },
    ],
    gistQuestion: { question: 'Hoe lang woont Nour hier?', options: ['Sinds vorige week', 'Sinds vorig jaar', 'Drie dagen'], answerIndex: 0 },
    dictation: { audioText: 'Ik heet Nour en ik woon hier.', hint: 'Introduce yourself and say where you live.', translation: 'I am Nour and I live here.' },
  },
  writing: {
    surgery: { translation: 'Tomorrow I go to school.', brokenTokens: ['ik', 'Morgen', 'naar', 'ga', 'school.'], correctOrder: ['Morgen', 'ga', 'ik', 'naar', 'school.'], hint: 'Time first, then verb, then subject.' },
    translations: [
      { promptEn: 'I have no time today.', promptAr: 'I have no time today.', answer: 'Ik heb vandaag geen tijd.', alt: ['Vandaag heb ik geen tijd.'] },
      { promptEn: 'Do you live here?', promptAr: 'Do you live here?', answer: 'Woon je hier?', alt: ['Woon jij hier?'] },
    ],
    freeWrite: {
      promptEn: 'Write 3 sentences about yourself: who you are, where you live and what you do every day.',
      promptAr: 'Write 3 sentences about yourself: who you are, where you live and what you do every day.',
      minSentences: 3,
      sample: 'Ik ben Nour. Ik woon in Utrecht. Elke dag leer ik Nederlands en ik praat met mijn buren.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Hallo! Ik heet Nour.', translation: 'Hello! I am Nour.' },
      { text: 'Ik woon hier sinds vorige week.', translation: 'I have lived here since last week.' },
      { text: 'Ik heb vandaag geen tijd.', translation: 'I have no time today.' },
      { text: 'Woon je hier?', translation: 'Do you live here?' },
    ],
    recall: [
      { scenarioEn: 'Say where you live.', scenarioAr: 'Say where you live.', cueNl: 'Ik woon ...', sampleAnswer: 'Ik woon in Utrecht.', keywords: ['ik woon'] },
      { scenarioEn: 'Say you have no time today.', scenarioAr: 'Say you have no time today.', cueNl: 'Ik heb vandaag ...', sampleAnswer: 'Ik heb vandaag geen tijd.', keywords: ['geen', 'tijd'] },
    ],
  },
};

export const KIT_REVIEW: Kit = {
  concepts: [
    c(
      'REVIEW',
      'Everything stays in place',
      'Time first? Then verb in position 2 and subject in position 3. Past participle and infinitive always go at the end.',
      {
        type: 'animated_swap_sentence',
        baseTokens: [
          tok(1, 'Ik', { slot: 1, role: 'subject' }),
          tok(2, 'heb', { slot: 2, role: 'verb_v2', color: 'emerald', locked: true }),
          tok(3, 'gisteren', { slot: 3, color: 'sky' }),
          tok(4, 'een', { slot: 4 }),
          tok(5, 'boek', { slot: 5 }),
          tok(6, 'gekocht.', { slot: 6, color: 'purple' }),
        ],
        invertedOrder: ['3', '2', '1', '4', '5', '6'],
        baseLabel: 'Normal',
        invertedLabel: 'Yesterday first!',
      },
      { check: chk('Welke zin is goed?', ['Gisteren ik heb een boek gekocht.', 'Gisteren heb ik een boek gekocht.'], 1) },
    ),
    c(
      'REVIEW',
      'The four major pitfalls',
      'Always check: verb in position 2, time before place, verb at the end in the subordinate clause, and no double negation.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik heb gisteren gekocht een boek.', right: 'Ik heb gisteren een boek gekocht.' },
          { wrong: 'Ik blijf thuis, omdat ik ben ziek.', right: 'Ik blijf thuis, omdat ik ziek ben.' },
          { wrong: 'Ik heb geen fiets niet.', right: 'Ik heb geen fiets.' },
        ],
      },
      { check: chk('Wat is goed?', ['Hij heeft zijn moeder opgebeld.', 'Hij heeft opgebeld zijn moeder.'], 0) },
    ),
    c(
      'REVIEW',
      'Checklist for the boss',
      'Reread your sentence and check: verb in position 2, time before place, and in the subordinate clause the verb at the end.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Verb in position 2', color: 'emerald' },
          { label: 'Time before place', color: 'sky' },
          { label: 'Subclause: verb at the end', color: 'rose' },
        ],
        example: 'Morgen ga ik naar Utrecht, omdat ik een afspraak heb.',
        exampleEn: 'Tomorrow I am going to Utrecht, because I have an appointment.',
      },
      { check: chk('Wat is goed?', ['Morgen ga ik naar Utrecht, omdat ik een afspraak heb.', 'Morgen ik ga naar Utrecht, omdat ik heb een afspraak.'], 0) },
    ),
  ],
  reading: {
    title: 'Een brief aan mijn docent',
    text: 'Beste meneer De Vries, Ik schrijf u omdat ik graag wil vertellen hoe het met mijn Nederlands gaat. Vroeger durfde ik niet te praten, maar nu voel ik me veel zekerder. Ik heb al veel woorden geleerd en ik oefen elke dag met mijn buren. Toch vind ik de grammatica soms nog moeilijk, vooral de bijzinnen. Daarom wil ik u vragen of u mij extra oefeningen kunt geven. Met vriendelijke groet, Sam.',
    vocab: [
      { nl: 'durfde', en: 'dared', ar: 'Sounds like DUURV-duh' },
      { nl: 'zekerder', en: 'more confident', ar: 'Sounds like ZAY-ker-der' },
      { nl: 'oefeningen', en: 'exercises', ar: 'Sounds like OO-fuh-nuh-khun (oe = "oo" in "boot", g = throaty "kh")' },
      { nl: 'groet', en: 'greeting', ar: 'Sounds like GROOT (oe = "oo" in "boot", g = throaty "kh")', article: 'de' },
    ],
    gistQuestion: { question: 'Waarom schrijft Sam aan de docent?', answer: 'Daarom wil ik u vragen of u mij extra oefeningen kunt geven.' },
    checks: [{ before: 'Vroeger durfde ik niet te praten,', after: 'nu voel ik me veel zekerder.', options: ['maar', 'omdat', 'dus'], answer: 'maar' }],
  },
  listening: {
    title: 'Bij de balie',
    script: [
      { speaker: 'A', text: 'Goedemiddag, ik wil me graag inschrijven voor de taalcursus.', translation: 'Good afternoon, I would like to register for the language course.' },
      { speaker: 'B', text: 'Natuurlijk. Heeft u al een intakegesprek gehad?', translation: 'Of course. Have you already had an intake interview?' },
      { speaker: 'A', text: 'Nee, nog niet. Ik heb wel al een boek gekocht.', translation: 'No, not yet. I have already bought a book though.' },
      { speaker: 'B', text: 'Prima. Dan maak ik nu een afspraak voor u, want de cursus begint volgende week.', translation: 'Great. Then I will make an appointment for you now, because the course starts next week.' },
    ],
    gistQuestion: { question: 'Wat wil de spreker doen?', options: ['Zich inschrijven voor de taalcursus', 'Een boek kopen', 'Een afspraak afzeggen'], answerIndex: 0 },
    dictation: { audioText: 'Ik wil me graag inschrijven voor de taalcursus.', hint: 'Reflexive verb: me inschrijven.', translation: 'I would like to register for the language course.' },
  },
  writing: {
    surgery: { translation: 'I am tired, because I worked hard yesterday.', brokenTokens: ['moe,', 'Ik', 'omdat', 'gisteren', 'ben', 'ik', 'hard', 'heb', 'gewerkt.'], correctOrder: ['Ik', 'ben', 'moe,', 'omdat', 'ik', 'gisteren', 'hard', 'heb', 'gewerkt.'], hint: 'Main clause + omdat + subject + ... + verb.' },
    translations: [
      { promptEn: 'I have been living in Utrecht for two years, because I like the city.', promptAr: 'I\'ve been living in Utrecht for two years because I love the city.', answer: 'Ik woon al twee jaar in Utrecht, omdat ik de stad leuk vind.' },
      { promptEn: 'Could you speak a little slower? (formal)', promptAr: 'Could you speak a bit slower?', answer: 'Zou u wat langzamer kunnen praten?' },
    ],
    freeWrite: {
      promptEn: 'Write 3 sentences: what did you learn, what is still difficult, and what do you want to do next?',
      promptAr: 'Write 3 sentences: what you learned, what is still difficult, and what you want to do next.',
      minSentences: 3,
      sample: 'Ik heb al veel woorden geleerd en ik kan korte gesprekken voeren. De bijzinnen vind ik nog moeilijk. Daarom wil ik elke dag extra oefenen.',
    },
  },
  speaking: {
    shadowing: [
      { text: 'Vroeger durfde ik niet te praten, maar nu voel ik me zekerder.', translation: 'I used to be afraid to speak, but now I feel more confident.' },
      { text: 'Morgen ga ik naar Utrecht, omdat ik een afspraak heb.', translation: 'Tomorrow I am going to Utrecht, because I have an appointment.' },
      { text: 'Zou u wat langzamer kunnen praten?', translation: 'Could you speak a little slower?' },
    ],
    recall: [
      { scenarioEn: 'Say what you find difficult in Dutch.', scenarioAr: 'Say what you find difficult in Dutch.', cueNl: 'Ik vind ... nog moeilijk.', sampleAnswer: 'Ik vind de bijzinnen nog moeilijk.', keywords: ['vind', 'moeilijk'] },
      { scenarioEn: 'Ask politely for extra exercises.', scenarioAr: 'Ask politely for extra exercises.', cueNl: 'Zou u mij ...?', sampleAnswer: 'Zou u mij extra oefeningen kunnen geven?', keywords: ['zou', 'oefeningen'] },
    ],
  },
};
