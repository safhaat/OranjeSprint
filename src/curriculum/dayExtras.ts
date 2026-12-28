// Day-specific concept screens for days whose title/subtitle teach more than the shared kit covers.
// buildOfflineLesson appends these after the kit's own concepts, so every day matches its plan.
import type { ConceptScreen } from '../types';
import { c, chk, tok } from './kitTypes';
import { DAY_FOCUS } from './dayFocus';

export const DAY_EXTRAS: Record<number, ConceptScreen[]> = {
  ...DAY_FOCUS,
  37: [
    c(
      'ER + PLACE',
      'Er staat, er ligt, er woont',
      'With an indefinite subject (een tafel, een boek), Dutch often starts with er + the verb: Er staat een tafel in de kamer. Er ligt een boek op tafel. Er woont een familie boven ons. The verb still agrees with the subject: er staat (singular), er staan (plural).',
      {
        type: 'token_sentence',
        tokens: [tok(1, 'Er', { color: 'teal' }), tok(2, 'staat', { color: 'emerald' }), tok(3, 'een'), tok(4, 'tafel'), tok(5, 'in'), tok(6, 'de', { color: 'blue' }), tok(7, 'kamer.')],
        translation: 'There is a table in the room.',
      },
      { check: chk('Welke zin is goed?', ['Er staan drie stoelen in de tuin.', 'Er staat drie stoelen in de tuin.'], 0, 'Drie stoelen is plural, so the verb is staan.') },
    ),
   ],
  38: [
    c(
      'ER + QUANTITY',
      'Ik heb er twee',
      'er replaces a noun that both people already know, after a number or quantity: Heb je broers? — Ja, ik heb er twee. Hoeveel appels heb je? — Ik heb er drie. You can also say: Er zijn er drie.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik heb er twee broers.', right: 'Ik heb er twee. (broers is al genoemd)' },
          { wrong: 'Ik heb drie er.', right: 'Ik heb er drie.' },
          { wrong: 'Er is er veel.', right: 'Er zijn er veel.' },
        ],
      },
      { check: chk('Je hebt drie fietsen. Wat zeg je?', ['Ik heb er drie.', 'Ik heb drie er.'], 0, 'er comes directly after the verb; the number comes after er.') },
    ),
   ],
  40: [
    c(
      'ER IN QUESTIONS',
      'Waar denk je aan?',
      'Ask about a thing with waar + preposition: Waar denk je aan? Waar wacht je op? Waar praat je over? The preposition goes at the end. Answer with daar + preposition or er + preposition: Daar denk ik aan. / Ik denk eraan.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Op waar wacht je?', right: 'Waar wacht je op?' },
          { wrong: 'Waar denk je aan het?', right: 'Waar denk je aan?' },
          { wrong: 'Aan wie denk je? (over een ding)', right: 'Waar denk je aan? (ding); Aan wie denk je? (persoon)' },
        ],
      },
      { check: chk('Welke vraag is goed?', ['Waar wacht je op?', 'Op waar wacht je?'], 0) },
    ),
   ],
  41: [
    c(
      'ER-MATRIX',
      'All uses of er in one check',
      'Four uses: 1) existence: Er is een café. 2) quantity: Ik heb er twee. 3) location: Er staat een tafel. 4) thing + preposition: Ik wacht erop / Waar wacht je op?',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Er is veel winkels in de buurt.', right: 'Er zijn veel winkels in de buurt.' },
          { wrong: 'Ik wacht op het.', right: 'Ik wacht erop.' },
          { wrong: 'Hoeveel broers? Ik heb twee er.', right: 'Hoeveel broers? Ik heb er twee.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Er zijn veel winkels in de buurt.', 'Er is veel winkels in de buurt.'], 0) },
    ),
   ],
  45: [
    c(
      'CLAUSE IN A CLAUSE',
      'Two relative clauses in one sentence',
      'You can add two relative clauses to one sentence. Each clause keeps the verb at the end: De man die daar woont, heeft een hond die altijd blaft. Keep each clause short so the listener can follow.',
      {
        type: 'token_sentence',
        tokens: [tok(1, 'De'), tok(2, 'man'), tok(3, 'die', { color: 'purple' }), tok(4, 'daar'), tok(5, 'woont,', { color: 'emerald' }), tok(6, 'heeft'), tok(7, 'een'), tok(8, 'hond'), tok(9, 'die', { color: 'purple' }), tok(10, 'altijd'), tok(11, 'blaft.', { color: 'emerald' })],
        translation: 'The man who lives there has a dog that always barks.',
      },
      { check: chk('Welke zin is goed?', ['De man die daar woont, heeft een hond die altijd blaft.', 'De man die daar woont, heeft een hond die blaft altijd.'], 0) },
    ),
   ],
  49: [
    c(
      'PASSIVE WITH MODALS',
      'Het moet gedaan worden',
      'With a modal verb, the passive is: modal + past participle + worden. Het moet vandaag gedaan worden. De brief kan morgen verstuurd worden. De auto mag hier niet geparkeerd worden.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Het', color: 'blue' },
          { label: 'moet', color: 'purple' },
          { label: 'gedaan', color: 'emerald' },
          { label: 'worden.', color: 'purple' },
        ],
        example: 'Het formulier moet vandaag ingevuld worden.',
        exampleEn: 'The form has to be filled in today.',
      },
      { check: chk('Welke zin is goed?', ['Het formulier moet vandaag ingevuld worden.', 'Het formulier moet vandaag invullen worden.'], 0) },
    ),
   ],
  50: [
    c(
      'PASSIVE RESULT',
      'Het park is geopend',
      'For a finished result, Dutch uses zijn + past participle: Het park is vorig jaar geopend. De brief is verstuurd. Use worden for a process or for something that happens again: Het park wordt elk jaar opnieuw geopend.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Het park wordt vorig jaar geopend.', right: 'Het park is vorig jaar geopend.' },
          { wrong: 'De brief wordt gisteren verstuurd.', right: 'De brief is gisteren verstuurd.' },
          { wrong: 'De winkel wordt nu open.', right: 'De winkel is nu open.' },
        ],
      },
      { check: chk('Welke zin is goed? (het resultaat is klaar)', ['Het park is vorig jaar geopend.', 'Het park wordt vorig jaar geopend.'], 0) },
    ),
   ],
  51: [
    c(
      'PASSIVE REVIEW',
      'Describing a process',
      'Use worden + past participle to describe how something is done: Eerst worden de pakketten gesorteerd. Daarna worden ze bezorgd. De klant wordt gebeld als hij niet thuis is.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'De pakketten word elke ochtend bezorgd.', right: 'De pakketten worden elke ochtend bezorgd.' },
          { wrong: 'De klant wordt gebeld door als hij niet thuis is.', right: 'De klant wordt gebeld als hij niet thuis is.' },
          { wrong: 'Eerst de pakketten worden gesorteerd.', right: 'Eerst worden de pakketten gesorteerd.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['De pakketten worden elke ochtend bezorgd.', 'De pakketten word elke ochtend bezorgd.'], 0) },
    ),
   ],
  53: [
    c(
      'TE + INFINITIVE',
      'Proberen te, vergeten te, beginnen te',
      'Some verbs take te + infinitive: Ik probeer te slapen. Hij vergeet de deur op slot te doen. Ik begin het te begrijpen. We besluiten morgen te vertrekken.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Ik', color: 'blue' },
          { label: 'probeer', color: 'emerald' },
          { label: 'Nederlands', color: 'plain' },
          { label: 'te spreken.', color: 'purple' },
        ],
        example: 'Ik probeer elke dag Nederlands te spreken.',
        exampleEn: 'I try to speak Dutch every day.',
      },
      { check: chk('Welke zin is goed?', ['Ik probeer Nederlands te spreken.', 'Ik probeer te spreken Nederlands.'], 0) },
    ),
   ],
  55: [
    c(
      'WALKING & BUSY',
      'Lopen te, bezig zijn met',
      'Hij loopt te bellen = he is walking and calling. Zij lopen te praten. You can also say: Ik ben bezig met mijn huiswerk. Ik ben mijn huiswerk aan het maken.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Hij loopt bellen te.', right: 'Hij loopt te bellen.' },
          { wrong: 'Ik ben bezig mijn huiswerk.', right: 'Ik ben bezig met mijn huiswerk.' },
          { wrong: 'Zij loopt te praat.', right: 'Zij loopt te praten.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Ik ben bezig met mijn huiswerk.', 'Ik ben bezig mijn huiswerk.'], 0) },
    ),
   ],
  56: [
    c(
      'LATEN',
      'Ik laat mijn fiets maken',
      'laten + infinitive means that someone else does the action for you: Ik laat mijn fiets repareren. Hij laat zijn haar knippen. Ze laat het eten bezorgen.',
      {
        type: 'token_sentence',
        tokens: [tok(1, 'Ik', { color: 'blue' }), tok(2, 'laat', { color: 'emerald' }), tok(3, 'mijn'), tok(4, 'fiets'), tok(5, 'repareren.', { color: 'purple' })],
        translation: 'I am having my bike repaired.',
      },
      { check: chk('Welke zin is goed?', ['Ik laat mijn fiets repareren.', 'Ik laat repareren mijn fiets.'], 0) },
    ),
   ],
  60: [
    c(
      'EACH OTHER',
      'Elkaar',
      'elkaar = each other: Wij helpen elkaar. Ze kennen elkaar al jaren. Zij bellen elkaar elke dag. In a sentence with a reflexive verb: Wij zien elkaar, Wij spreken elkaar.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Wij bellen ons elkaar elke dag.', right: 'Wij bellen elkaar elke dag.' },
          { wrong: 'Wij helpen samen.', right: 'Wij helpen elkaar.' },
          { wrong: 'Elkaar kennen ze al jaren.', right: 'Ze kennen elkaar al jaren.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Wij bellen elkaar elke dag.', 'Wij bellen ons elkaar elke dag.'], 0) },
    ),
   ],
  61: [
    c(
      'POLITE + REFLEXIVE',
      'Zou u ...? + reflexive verb',
      'Combine a polite request with zich: Zou u mij kunnen zeggen waar het postkantoor is? Voelt u zich vrij om iets te vragen. Note the word order: kunnen + infinitive + rest at the end.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Zou u kunnen mij zeggen waar is het postkantoor?', right: 'Zou u mij kunnen zeggen waar het postkantoor is?' },
          { wrong: 'Voel u zich vrij om iets te vragen.', right: 'Voelt u zich vrij om iets te vragen.' },
          { wrong: 'Zou u mij helpen kunnen?', right: 'Zou u mij kunnen helpen?' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Zou u mij kunnen zeggen waar het postkantoor is?', 'Zou u kunnen mij zeggen waar is het postkantoor?'], 0) },
    ),
   ],
  62: [
    c(
      'HOUSING & RENTING',
      'De huur, de huurbaas, verhuizen',
      'Words for renting: de huur (rent), de huurbaas (landlord), het huurcontract, de woning, verhuizen (to move). Ik betaal de huur op de eerste van de maand. Mijn huurbaas is aardig. We verhuizen volgende maand.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Ik betaal', color: 'blue' },
          { label: 'de huur', color: 'purple' },
          { label: 'elke maand.', color: 'plain' },
        ],
        example: 'Ik betaal de huur op de eerste van de maand.',
        exampleEn: 'I pay the rent on the first of the month.',
      },
      { check: chk('Welke zin is goed?', ['Ik betaal elke maand de huur.', 'Ik betaal elke maand het huur.'], 0, 'huur is a de-word: de huur.') },
    ),
   ],
  63: [
    c(
      'WORK & APPLYING',
      'Solliciteren, de collega, het salaris',
      'Words for work: solliciteren naar een baan (to apply for a job), de collega, de baas, het salaris, de vergadering. Hij solliciteert naar een nieuwe baan. Mijn salaris wordt elk jaar hoger. Ik heb morgen een vergadering.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Hij solliciteert een nieuwe baan.', right: 'Hij solliciteert naar een nieuwe baan.' },
          { wrong: 'Mijn salaris word elk jaar hoger.', right: 'Mijn salaris wordt elk jaar hoger.' },
          { wrong: 'Mijn salaris is hoger dan mijn collega.', right: 'Mijn salaris is hoger dan dat van mijn collega.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Hij solliciteert naar een nieuwe baan.', 'Hij solliciteert een nieuwe baan.'], 0) },
    ),
   ],
  65: [
    c(
      'A2→B1 REVIEW',
      'Er, passive and relative in one sentence',
      'Put the phase 3 topics together: De woning die ik huur, wordt volgende week geschilderd. Er wordt veel werk verzet, waarover de huurbaas tevreden is. Check: die/dat after the noun, wordt/worden agrees with the subject, er for existence.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'De woning die ik huur, word volgende week geschilderd.', right: 'De woning die ik huur, wordt volgende week geschilderd.' },
          { wrong: 'De woning wat ik huur, wordt geschilderd.', right: 'De woning die ik huur, wordt geschilderd.' },
          { wrong: 'Er wordt veel werk verzet, waar de huurbaas over tevreden is.', right: 'Er wordt veel werk verzet, waarover de huurbaas tevreden is.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['De woning die ik huur, wordt volgende week geschilderd.', 'De woning die ik huur, word volgende week geschilderd.'], 0) },
    ),
   ],
  68: [
    c(
      'HOOR, ZEG, EIGENLIJK',
      'Softeners and honesty words',
      'hoor adds warmth or surprise: Het is koud, hoor! eigenlijk = actually, often starts a sentence: Eigenlijk heb ik geen tijd. zeg = hey/listen: Zeg, heb je even? These words change the tone, not the facts.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Eigenlijk ik wil liever thuisblijven.', right: 'Eigenlijk wil ik liever thuisblijven.' },
          { wrong: 'hoor = ik ben boos', right: 'hoor = vriendelijk of verrassend, meestal aan het eind: Het is koud, hoor!' },
          { wrong: 'Zeg heb je even?', right: 'Zeg, heb je even?' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Eigenlijk wil ik liever thuisblijven.', 'Eigenlijk ik wil liever thuisblijven.'], 0) },
    ),
   ],
  69: [
    c(
      'GEWOON & NOU',
      'Just and come on',
      'gewoon = just / simply, it makes things casual: Ik neem gewoon de bus. nou = well, come on: Doe nou maar. Nou, ik ga. It often makes a request friendlier or softer.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Ik', color: 'blue' },
          { label: 'neem', color: 'emerald' },
          { label: 'gewoon', color: 'teal' },
          { label: 'de bus.', color: 'plain' },
        ],
        example: 'Ik neem gewoon de bus.',
        exampleEn: 'I will just take the bus.',
      },
      { check: chk('Welke zin is goed?', ['Ik neem gewoon de bus.', 'Ik gewoon neem de bus.'], 0) },
    ),
   ],
  70: [
    c(
      'PARTICLES IN CONVERSATION',
      'Tone, not facts',
      'Listen for the feeling: Kom je langs? (neutral) Kom je even langs? (friendly, short visit) Je komt toch wel? (seeking confirmation). The facts stay the same; the particle changes the tone.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Kom je even langs? (formeel)', right: 'Kom je even langs? (informeel en vriendelijk)' },
          { wrong: 'Je blijft toch wel slapen? (bevel)', right: 'Je blijft toch wel slapen? (hoopvol)' },
          { wrong: 'Zeg het maar. (hard bevel)', right: 'Zeg het maar. (zacht, aanmoedigend)' },
        ],
      },
      { check: chk('Welke zin klinkt vriendelijker?', ['Kom je even langs?', 'Kom hier.'], 0) },
    ),
   ],
  71: [
    c(
      'TONE & NUANCE',
      'Polite, direct or cosy',
      'Choose the tone that fits the situation. A friendly invitation: Kom gezellig langs! A neutral question: Heb je vanavond tijd? A direct request at work: Kunt u dit vandaag afronden? With particles and zou you make the same message softer.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'U moet nu komen. (uitnodiging)', right: 'Kom gezellig langs!' },
          { wrong: 'Kun je me helpen? (tegen je baas)', right: 'Zou u mij kunnen helpen?' },
          { wrong: 'Ik wil koffie. (in een café)', right: 'Mag ik een koffie, alstublieft?' },
        ],
      },
      { check: chk('Welke zin klinkt vriendelijk op een feestje?', ['Kom gezellig langs!', 'U moet nu komen.'], 0) },
    ),
   ],
  73: [
    c(
      'REGRET',
      'Ik had beter moeten opletten',
      'You regret something in the past with had + moeten + infinitive: Ik had beter moeten opletten. Ik had het niet moeten zeggen. Ik had eerder moeten bellen.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Ik', color: 'blue' },
          { label: 'had', color: 'emerald' },
          { label: 'beter', color: 'sky' },
          { label: 'moeten', color: 'purple' },
          { label: 'opletten.', color: 'purple' },
        ],
        example: 'Ik had beter moeten opletten.',
        exampleEn: 'I should have paid better attention.',
      },
      { check: chk('Welke zin is goed?', ['Ik had beter moeten opletten.', 'Ik had beter moeten oplet.'], 0) },
    ),
   ],
  74: [
    c(
      'LATEN + INFINITIVE CLUSTER',
      'Ik heb mijn fiets laten maken',
      'With hebben, laten stays an infinitive and goes together with the main infinitive at the end: Ik heb mijn fiets laten maken. Hij heeft zijn huis laten schilderen. Zij heeft haar haar laten knippen.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik heb mijn fiets gemaakt laten.', right: 'Ik heb mijn fiets laten maken.' },
          { wrong: 'Ik heb laten mijn fiets maken.', right: 'Ik heb mijn fiets laten maken.' },
          { wrong: 'Hij heeft zijn huis geschilderd laten.', right: 'Hij heeft zijn huis laten schilderen.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Ik heb mijn fiets laten maken.', 'Ik heb mijn fiets gemaakt laten.'], 0) },
    ),
   ],
  75: [
    c(
      'HYPOTHETICAL CLUSTERS',
      'Ik zou dat hebben moeten doen',
      'Past hypothetical with zou: zou + hebben + moeten + infinitive. Ik zou dat hebben moeten doen. Als ik het geweten had, zou ik je hebben geholpen. The auxiliary hebben comes before the infinitives.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik zou dat moeten hebben doen.', right: 'Ik zou dat hebben moeten doen.' },
          { wrong: 'Als ik het had geweten, zou ik hebben je geholpen.', right: 'Als ik het geweten had, zou ik je hebben geholpen.' },
          { wrong: 'Ik zou je moeten hebben geholpen.', right: 'Ik zou je hebben moeten helpen.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Ik zou dat hebben moeten doen.', 'Ik zou dat moeten hebben doen.'], 0) },
    ),
   ],
  76: [
    c(
      'VERB CLUSTERS REVIEW',
      'Word order at the end',
      'Review the order of verbs at the end of longer sentences: Hij heeft het niet kunnen afmaken. Ik had het eerder moeten zeggen. Ze is niet komen opdagen.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Hij heeft het niet afmaken kunnen.', right: 'Hij heeft het niet kunnen afmaken.' },
          { wrong: 'Ik had moeten het eerder zeggen.', right: 'Ik had het eerder moeten zeggen.' },
          { wrong: 'Ze is niet opdagen komen.', right: 'Ze is niet komen opdagen.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Hij heeft het niet kunnen afmaken.', 'Hij heeft het niet afmaken kunnen.'], 0) },
    ),
   ],
  78: [
    c(
      'EFFE, FF & ZEG MAAR',
      'Fast Dutch chunks',
      'effe and ff are informal spellings of even: Kom ff hier. zeg maar means sort of or you could say: Dat is zeg maar mijn beste vriend. joh and hoor soften a sentence: Rustig maar, joh.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'ff = eens', right: 'ff = even' },
          { wrong: 'Dat is zeg maar mijn vriend. (formeel)', right: 'Dat is zeg maar mijn vriend. (informeel, "sort of")' },
          { wrong: 'Kom hier. (vriendelijk)', right: 'Kom ff hier. (vriendelijk en informeel)' },
        ],
      },
      { check: chk("Wat betekent 'ff'?", ['even', 'eens', 'erg'], 0) },
    ),
   ],
  85: [
    c(
      'OPINION & ESSAY',
      'Mening, argument, voorbeeld, conclusie',
      'A short opinion text has four steps: 1) your opinion (Ik vind dat ...), 2) an argument (omdat ... / Ten eerste ...), 3) an example (Bijvoorbeeld ...), 4) a conclusion (Daarom ... / Kortom ...). Use signposts so the reader can follow you.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Ik vind dat...', color: 'blue' },
          { label: 'Ten eerste...', color: 'purple' },
          { label: 'Bijvoorbeeld...', color: 'teal' },
          { label: 'Daarom...', color: 'emerald' },
        ],
        example: 'Ik vind dat thuiswerken fijn is. Ten eerste bespaar je reistijd. Bovendien kun je rustig werken. Daarom werk ik graag thuis.',
        exampleEn: 'I think working from home is nice. First, you save travel time. Moreover, you can work quietly. That is why I like working from home.',
      },
      { check: chk('Welke zin is goed?', ['Ten eerste bespaar je tijd. Bovendien is het goedkoper.', 'Ten eerste bespaar je tijd. Bovendien het is goedkoper.'], 0, 'After bovendien comes the verb first: bovendien is het ...') },
    ),
   ],
  86: [
    c(
      'DEBATE & NUANCE',
      'Responding to a counterargument',
      'Stay calm and show you understood the other person: Ik begrijp wat u zegt, maar ... / Daar ben ik het deels mee eens. / Aan de andere kant ... Then give your reason. This makes your answer stronger than "Nee, dat is niet waar."',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Nee, dat is niet waar. (debat)', right: 'Ik begrijp wat je zegt, maar ik denk er anders over.' },
          { wrong: 'Ik begrijp wat je zegt, omdat ik denk er anders over.', right: 'Ik begrijp wat je zegt, maar ik denk er anders over.' },
          { wrong: 'Daar ben ik mee eens deels.', right: 'Daar ben ik het deels mee eens.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Ik begrijp wat je zegt, maar ik denk er anders over.', 'Ik begrijp wat je zegt, omdat ik denk er anders over.'], 0) },
    ),
   ],
  88: [
    c(
      'LISTENING STRATEGY',
      'Gist first, then details',
      'First listen for the general topic and the opinion of the speaker. Then listen for keywords: maar, echter, dus, tenzij, cijfers en tijden. Do not try to write down every word.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Eerst schrijf ik elk woord op.', right: 'Eerst luister ik naar het algemene onderwerp.' },
          { wrong: 'maar = extra argument', right: 'maar = contrast; bovendien = extra argument' },
          { wrong: 'tenzij = daarom', right: 'tenzij = unless; daarom = therefore' },
        ],
      },
      { check: chk('Wat doe je eerst bij een luisterfragment?', ['Luisteren naar het algemene onderwerp', 'Elk woord opschrijven'], 0) },
    ),
   ],
  89: [
    c(
      'WRITING EXAM',
      'Inleiding, kern, conclusie',
      'A short exam text has three parts: an introduction (what is it about?), a body with 2-3 arguments (Ten eerste ..., Bovendien ..., Daarnaast ...), and a conclusion (Daarom ... / Kortom ...). Write short sentences and check verb position 2.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Inleiding', color: 'blue' },
          { label: 'Kern', color: 'purple' },
          { label: 'Conclusie', color: 'emerald' },
        ],
        example: 'Ik vind dat iedereen een nieuwe taal zou moeten leren. Ten eerste opent het deuren. Bovendien word je er creatiever van. Daarom vind ik dat scholen meer talen moeten aanbieden.',
        exampleEn: 'I think everyone should learn a new language. First, it opens doors. Moreover, it makes you more creative. That is why I think schools should offer more languages.',
      },
      { check: chk('Welke tekst heeft een goede opbouw?', ['Inleiding, kern met argumenten, conclusie.', 'Alleen een conclusie.'], 0) },
    ),
   ],
};
