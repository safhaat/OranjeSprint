// Day-specific focus screens for Days 6-90. Each screen teaches the exact subtitle of that day.
// The shared kit gives the main practice; these screens add the missing sub-topic and a quick check.
import type { ConceptScreen } from '../types';
import { c, chk } from './kitTypes';

export const DAY_FOCUS: Record<number, ConceptScreen[]> = {
  6: [
    c(
      'QUESTION PATTERN',
      'Two question shapes',
      'Yes/no question: verb first (Woon je hier?). Wh-question: question word + verb + subject (Waar woon je?). The verb stays in position 2.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Waar jij woont?', right: 'Waar woon jij?' },
          { wrong: 'Jij woont hier?', right: 'Woon jij hier?' },
          { wrong: 'Wat jij drinkt?', right: 'Wat drink jij?' },
        ],
      },
      { check: chk('Welke vraag is goed?', ['Waar woon je?', 'Waar je woont?'], 0, 'Question word first, then the verb, then the subject.') },
    ),
  ],
  7: [
    c(
      'DE OR HET',
      'De is the default, het is a habit',
      'Most Dutch nouns take de. Learn each het-word as one block: het huis, het boek, het raam. When you are unsure, de is the safer choice.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'de boek', right: 'het boek' },
          { wrong: 'het tafel', right: 'de tafel' },
          { wrong: 'de huis', right: 'het huis' },
        ],
      },
      { check: chk('Welk lidwoord is goed?', ['de raam', 'het raam'], 1, 'Raam is a het-word: het raam.') },
    ),
  ],
  8: [
    c(
      'DIMINUTIVES',
      '-je makes every word het',
      'A diminutive always takes het: het huis wordt het huisje, het brood wordt het broodje, de kop wordt het kopje. Endings: -je, -tje, -pje, -etje.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'de meisje', right: 'het meisje' },
          { wrong: 'de huisje', right: 'het huisje' },
          { wrong: 'de kopje', right: 'het kopje (de kop → het kopje)' },
        ],
      },
      { check: chk('Welk lidwoord hoort bij "broodje"?', ['de', 'het'], 1, 'Every -je word is a het-word: het broodje.') },
    ),
  ],
  9: [
    c(
      'MONEY',
      'Paying and prices',
      'Ask the price with Hoeveel kost het? Pay with de pinpas (card) or contant (cash). Say prices as three euro fifty: drie euro vijftig.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Hoeveel kost?', right: 'Hoeveel kost het?' },
          { wrong: 'Ik betaal met contant.', right: 'Ik betaal contant.' },
          { wrong: 'Het kost drie euro en vijftig cent.', right: 'Het kost drie euro vijftig.' },
        ],
      },
      { check: chk('Hoe vraag je de prijs?', ['Hoeveel kost het?', 'Waar kost het?'], 0, 'Hoeveel = how much.') },
    ),
  ],
  10: [
    c(
      'V2 MAGNET',
      'Verb in slot 2, always',
      'The finite verb is always in position 2. Start with time or place? The verb stays in slot 2 and the subject moves after it: Vandaag drink ik koffie.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Vandaag ik drink koffie.', right: 'Vandaag drink ik koffie.' },
          { wrong: 'Morgen hij werkt thuis.', right: 'Morgen werkt hij thuis.' },
          { wrong: 'In Utrecht ik woon.', right: 'In Utrecht woon ik.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Morgen ga ik naar school.', 'Morgen ik ga naar school.'], 0, 'Time first? Then verb in slot 2 and subject in slot 3.') },
    ),
  ],
  11: [
    c(
      'TIME, MANNER, PLACE',
      'TMP order',
      'Put time before manner before place: Ik ga morgen met de trein naar Utrecht. Time = morgen, manner = met de trein, place = naar Utrecht.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Time', color: 'sky' },
          { label: 'Manner', color: 'purple' },
          { label: 'Place', color: 'orange' },
        ],
        example: 'Ik ga morgen met de trein naar Utrecht.',
        exampleEn: 'Tomorrow I go to Utrecht by train.',
      },
      { check: chk('Welke zin is goed?', ['Ik ga naar Utrecht morgen met de trein.', 'Ik ga morgen met de trein naar Utrecht.'], 1, 'Time, then manner, then place.') },
    ),
  ],
  12: [
    c(
      'NIET OR GEEN',
      'Geen + noun, niet for the rest',
      'Use geen before a noun without an article: geen geld, geen tijd. Use niet for verbs, adjectives, adverbs and phrases with de or het: niet moe, niet naar school.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik heb niet tijd.', right: 'Ik heb geen tijd.' },
          { wrong: 'Ik ben geen moe.', right: 'Ik ben niet moe.' },
          { wrong: 'Hij gaat geen naar huis.', right: 'Hij gaat niet naar huis.' },
        ],
      },
      { check: chk('Wat is goed?', ['Ik heb niet geld.', 'Ik heb geen geld.'], 1, 'Geld is a noun without an article, so use geen.') },
    ),
  ],
  13: [
    c(
      'MODAL VERBS',
      'Modal + infinitive at the end',
      'With willen, kunnen, moeten and mogen, the second verb is an infinitive at the end: Ik wil naar huis gaan. Hij moet vandaag werken.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Ik', color: 'blue' },
          { label: 'wil', color: 'emerald' },
          { label: 'naar huis', color: 'plain' },
          { label: 'gaan.', color: 'purple' },
        ],
        example: 'Ik wil naar huis gaan.',
        exampleEn: 'I want to go home.',
      },
      { check: chk('Welke zin is goed?', ['Ik wil gaan naar huis.', 'Ik wil naar huis gaan.'], 1, 'The infinitive goes to the end.') },
    ),
  ],
  14: [
    c(
      'PERMISSION & FUTURE',
      'Mag, moet, hoeft niet, gaat',
      'mag = may, moet = must, hoeft niet = do not have to. Future with gaan + infinitive (Ik ga morgen werken) or the present with a time word.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Je hoeft niet te komen = You must not come.', right: 'Je hoeft niet te komen = You do not have to come.' },
          { wrong: 'Ik ga morgen werken gaan.', right: 'Ik ga morgen werken.' },
          { wrong: 'Mag ik gaan? = Must I go?', right: 'Mag ik gaan? = May I go?' },
        ],
      },
      { check: chk('Wat betekent "Je hoeft niet te komen"?', ['You do not have to come.', 'You must not come.'], 0, 'Hoeft niet = do not have to.') },
    ),
  ],
  15: [
    c(
      'BOSS CHECKLIST',
      'Your first conversation',
      'Introduce yourself (Ik ben ... / Ik heet ...), say where you live (Ik woon in ...), and ask a question back (En jij? / Waar woon je?). Use ik ben and ik heb correctly.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Ik ben...', color: 'blue' },
          { label: 'Ik woon...', color: 'emerald' },
          { label: 'En jij?', color: 'teal' },
        ],
        example: 'Ik ben Sam. Ik woon in Utrecht. En jij?',
        exampleEn: 'I am Sam. I live in Utrecht. And you?',
      },
      { check: chk('Welke vraag is goed?', ['Waar woon je?', 'Waar je woont?'], 0, 'Question word first, then the verb.') },
    ),
  ],
  16: [
    c(
      'SEPARABLE VERBS',
      'Prefix at the end',
      'In a main clause the prefix goes to the end: Ik bel mijn moeder op. The stress is on the prefix: OPbellen, AFspreken.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik opbel mijn moeder.', right: 'Ik bel mijn moeder op.' },
          { wrong: 'Wij spreken af om acht uur.', right: 'Wij spreken om acht uur af.' },
          { wrong: 'Hij staat op om zeven uur.', right: 'Hij staat om zeven uur op.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Ik bel mijn zus op.', 'Ik opbel mijn zus.'], 0, 'The prefix op goes to the end.') },
    ),
  ],
  17: [
    c(
      'SEPARABLE VERBS 2',
      'High-frequency split verbs',
      'Learn these as pairs: opstaan (get up), afspreken (arrange), meenemen (bring), thuiskomen (come home), ophalen (pick up). In a main clause the prefix moves to the end.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik sta op elke dag vroeg.', right: 'Ik sta elke dag vroeg op.' },
          { wrong: 'Neem je paraplu mee?', right: 'Neem je een paraplu mee?' },
          { wrong: 'Ik thuis kom om zes uur.', right: 'Ik kom om zes uur thuis.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Ik spreek met Tom af.', 'Ik afspreek met Tom.'], 0) },
    ),
  ],
  18: [
    c(
      'INVERSION + PREFIX',
      'Time first? Prefix still last',
      'Put a time word first and the subject moves after the verb. The prefix of a separable verb still goes to the end: Vanavond bel ik je op. Morgen kom ik thuis.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Vanavond ik bel je op.', right: 'Vanavond bel ik je op.' },
          { wrong: 'Morgen kom thuis ik.', right: 'Morgen kom ik thuis.' },
          { wrong: 'Vanavond ik kom thuis.', right: 'Vanavond kom ik thuis.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Morgen bel ik mijn baas op.', 'Morgen ik bel mijn baas op.'], 0) },
    ),
  ],
  19: [
    c(
      'SEPARABLE IN A SUBCLAUSE',
      'Together after omdat & modal',
      'In a subordinate clause or after a modal, the verb stays together: omdat ik je opbel, Ik moet je opbellen, Ik heb je opgebeld.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Omdat ik je bel op...', right: 'Omdat ik je opbel...' },
          { wrong: 'Ik moet je bellen op.', right: 'Ik moet je opbellen.' },
          { wrong: 'Ik heb je gebeld op.', right: 'Ik heb je opgebeld.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Ik blijf thuis, omdat ik je moet opbellen.', 'Ik blijf thuis, omdat ik je moet bellen op.'], 0) },
    ),
  ],
  20: [
    c(
      'PERFECT TENSE',
      'Hebben + participle at the end',
      'The perfect tense uses hebben + past participle. The participle goes at the end: Ik heb gisteren een boek gekocht. Regular participle: ge- + stem + t or d.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Ik', color: 'blue' },
          { label: 'heb', color: 'emerald' },
          { label: 'gisteren', color: 'sky' },
          { label: 'een boek', color: 'plain' },
          { label: 'gekocht.', color: 'purple' },
        ],
        example: 'Ik heb gisteren een boek gekocht.',
        exampleEn: 'I bought a book yesterday.',
      },
      { check: chk('Welke zin is goed?', ['Ik heb een boek gekocht.', 'Ik heb gekocht een boek.'], 0) },
    ),
  ],
  21: [
    c(
      'HEBBEN OR ZIJN',
      'Movement and staying take zijn',
      'Most verbs take hebben. Verbs of movement (gaan, komen, fietsen) and zijn, blijven and gebeuren take zijn: Ik ben gegaan, Ik ben gebleven.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik heb naar huis gegaan.', right: 'Ik ben naar huis gegaan.' },
          { wrong: 'Hij heeft thuis gebleven.', right: 'Hij is thuis gebleven.' },
          { wrong: 'Wij zijn een boek gekocht.', right: 'Wij hebben een boek gekocht.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Zij is naar school gegaan.', 'Zij heeft naar school gegaan.'], 0) },
    ),
  ],
  22: [
    c(
      "'T KOFSCHIP",
      '-t or -d in the participle',
      "Stem ends in t, k, f, s, ch or p? Add -t. Otherwise add -d. werken → gewerkt, koken → gekookt, maken → gemaakt, wonen → gewoond, reizen → gereisd.",
      {
        type: 'formula_pills',
        pills: [
          { label: 't k f s ch p', color: 'purple' },
          { label: '+ t', color: 'emerald' },
          { label: 'other letters', color: 'sky' },
          { label: '+ d', color: 'orange' },
        ],
        example: 'Ik heb gewerkt en ik heb gewoond.',
        exampleEn: 'I worked and I lived.',
      },
      { check: chk('Wat is het voltooid deelwoord van "maken"?', ['gemaakt', 'gemaakd'], 0, 'De stem mak eindigt op k, so add -t: gemaakt.') },
    ),
  ],
  23: [
    c(
      'IRREGULAR PARTICIPLES',
      'The top irregulars',
      'Memorise these by heart: geweest (been), gegaan (gone), gedaan (done), gezien (seen), gegeten (eaten), gebleven (stayed), gekomen (come), geworden (become).',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik heb in Utrecht geweest.', right: 'Ik ben in Utrecht geweest.' },
          { wrong: 'Hij heeft dat niet gedaan?', right: 'Hij heeft dat niet gedaan.' },
          { wrong: 'Wij hebben thuis gebleven.', right: 'Wij zijn thuis gebleven.' },
        ],
      },
      { check: chk('Wat is het voltooid deelwoord van "zien"?', ['gezien', 'gezied'], 0, 'Zien is irregular: gezien.') },
    ),
  ],
  24: [
    c(
      'STORY ORDER',
      'Tell what happened',
      'Use the perfect tense to list events: Eerst heb ik ontbeten. Daarna ben ik naar werk gegaan. In de avond heb ik een film gekeken. Time words make the order clear.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Eerst...', color: 'blue' },
          { label: 'Daarna...', color: 'emerald' },
          { label: 'In de avond...', color: 'purple' },
        ],
        example: 'Eerst heb ik ontbeten. Daarna ben ik naar mijn werk gegaan.',
        exampleEn: 'First I had breakfast. Then I went to work.',
      },
      { check: chk('Welk woord past eerst?', ['Daarna', 'Eerst'], 1, 'Eerst = first, daarna = after that.') },
    ),
  ],
  25: [
    c(
      'WAS & HAD',
      'Past tense: regular and was/had',
      'Regular imperfect: stem + de/te (ik woonde, hij werkte), plural + den/ten (wij woonden). Learn was, had, ging, kon, wilde as whole words.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik woonden in Utrecht.', right: 'Ik woonde in Utrecht.' },
          { wrong: 'Wij werkte hard.', right: 'Wij werkten hard.' },
          { wrong: 'Hij wast blij.', right: 'Hij was blij.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Zij waren moe.', 'Zij was moe.'], 0, 'Zij is plural here: zij waren moe.') },
    ),
  ],
  26: [
    c(
      'STRONG PAST FORMS',
      'Went, came, could',
      'Irregular imperfect forms you use every day: ging (went), kwam (came), kon (could), moest (had to), wilde (wanted), zou (would).',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik gingde naar de winkel.', right: 'Ik ging naar de winkel.' },
          { wrong: 'Hij hadde een auto.', right: 'Hij had een auto.' },
          { wrong: 'Wij kondde niet komen.', right: 'Wij konden niet komen.' },
        ],
      },
      { check: chk('Wat is de verleden tijd van "kunnen"?', ['kon', 'kunde'], 0, 'Kunnen is irregular: ik kon, wij konden.') },
    ),
  ],
  27: [
    c(
      'WOULD & WANTED',
      'Zou & wilde (past)',
      'zou = would / was going to. wilde = wanted. Use zou for dreams and hypothetical plans: Ik zou later dokter worden. Ik wilde vroeger leraar zijn.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik zoude later dokter worden.', right: 'Ik zou later dokter worden.' },
          { wrong: 'Ik willde vroeger leraar zijn.', right: 'Ik wilde vroeger leraar zijn.' },
          { wrong: 'Zou je dat leuk vindt?', right: 'Zou je dat leuk vinden?' },
        ],
      },
      { check: chk('Wat betekent "zou" hier?', ['would', 'must'], 0, 'Zou = would.') },
    ),
  ],
  28: [
    c(
      'STORYTELLING MIX',
      'Background + events',
      'Use the imperfect for the background (Het was koud. Ik woonde in Utrecht.) and the perfect for the events (Ik heb mijn vriend gebeld. We zijn naar de film gegaan).',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Het was koud, dus ik heb thuis gebleven.', right: 'Het was koud, dus ik ben thuis gebleven.' },
          { wrong: 'Vroeger heb ik in Utrecht gewoond.', right: 'Vroeger woonde ik in Utrecht.' },
          { wrong: 'Gisteren heb ik naar de film gegaan.', right: 'Gisteren ben ik naar de film gegaan.' },
        ],
      },
      { check: chk('Welke zin beschrijft de achtergrond?', ['Het was koud.', 'Ik heb mijn vriend gebeld.'], 0, 'Imperfectum describes the background.') },
    ),
  ],
  29: [
    c(
      'WANT VS OMDAT',
      'Two words for because',
      'want keeps normal word order (SVO). omdat sends the verb to the end: Ik blijf thuis, want ik ben ziek. Ik blijf thuis, omdat ik ziek ben.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik blijf thuis, want ik ziek ben.', right: 'Ik blijf thuis, want ik ben ziek.' },
          { wrong: 'Ik blijf thuis, omdat ik ben ziek.', right: 'Ik blijf thuis, omdat ik ziek ben.' },
          { wrong: 'Ik blijf thuis, omdat ik ben moe.', right: 'Ik blijf thuis, omdat ik moe ben.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Ik kom niet, omdat ik ziek ben.', 'Ik kom niet, omdat ik ben ziek.'], 0) },
    ),
  ],
  30: [
    c(
      'DAT, ALS, TERWIJL',
      'Verb at the end',
      'After dat, als and terwijl the verb goes to the end of the clause: Ik denk dat hij morgen komt. Als het regent, blijf ik thuis. Terwijl ik kook, luister ik naar muziek.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik denk dat hij komt morgen.', right: 'Ik denk dat hij morgen komt.' },
          { wrong: 'Als het regent, ik blijf thuis.', right: 'Als het regent, blijf ik thuis.' },
          { wrong: 'Terwijl ik kook, ik luister naar muziek.', right: 'Terwijl ik kook, luister ik naar muziek.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Ik hoor dat je ziek bent.', 'Ik hoor dat je bent ziek.'], 0) },
    ),
  ],
  31: [
    c(
      'SUBCLAUSE + PREFIX',
      'Together after omdat & als',
      'After omdat, als, dat or terwijl, the separable verb stays together at the end: omdat ik je opbel, als hij thuiskomt, terwijl wij afspreken.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Omdat ik je bel op...', right: 'Omdat ik je opbel...' },
          { wrong: 'Als hij thuis komt, ...', right: 'Als hij thuiskomt, ...' },
          { wrong: 'Terwijl wij spreken af...', right: 'Terwijl wij afspreken...' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Ik weet dat hij morgen opstaat.', 'Ik weet dat hij morgen staat op.'], 0) },
    ),
  ],
  32: [
    c(
      'MIXING CLAUSES',
      'Subclause first, then inversion',
      'A subclause before the main clause takes place 1. The main verb stays in slot 2 and the subject follows: Als het regent, blijf ik thuis. Omdat ik ziek ben, kom ik niet.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Als het regent, ik blijf thuis.', right: 'Als het regent, blijf ik thuis.' },
          { wrong: 'Omdat ik ziek ben, ik kom niet.', right: 'Omdat ik ziek ben, kom ik niet.' },
          { wrong: 'Hoewel het koud is, wij gaan wandelen.', right: 'Hoewel het koud is, gaan wij wandelen.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Als ik tijd heb, bel ik je.', 'Als ik tijd heb, ik bel je.'], 0) },
    ),
  ],
  33: [
    c(
      'ADJECTIVE ENDINGS',
      'Een + het-word = no -e',
      'Before een het-word, the adjective has no -e: een groot huis, een klein boek. With de-words, plurals and after de/het, add -e: de grote tafel, het kleine boek, grote huizen.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'een grote huis', right: 'een groot huis' },
          { wrong: 'het klein boek', right: 'het kleine boek' },
          { wrong: 'een mooi tafel', right: 'een mooie tafel' },
        ],
      },
      { check: chk('Welke vorm is goed?', ['een klein huis', 'een kleine huis'], 0, 'Een + het-word huis takes no -e.') },
    ),
  ],
  34: [
    c(
      'COMPARING',
      'Dan, not als',
      'Compare with dan: groter dan ik. Use als only for equal things: even groot als ik. Irregulars: goed → beter → best, veel → meer → meest.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Hij is groter als ik.', right: 'Hij is groter dan ik.' },
          { wrong: 'Zij is even groot dan ik.', right: 'Zij is even groot als ik.' },
          { wrong: 'Dit is goedder.', right: 'Dit is beter.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Amsterdam is groter dan Utrecht.', 'Amsterdam is groter als Utrecht.'], 0) },
    ),
  ],
  35: [
    c(
      'BOSS MY STORY',
      'Tell your past story',
      'Tell a story in four steps: time first (Vroeger...), background in the imperfect (Ik woonde...), events in the perfect (Ik heb... / Ik ben...), and a feeling at the end (Het was leuk).',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Vroeger...', color: 'sky' },
          { label: 'Ik woonde...', color: 'blue' },
          { label: 'Ik heb...', color: 'emerald' },
          { label: 'Het was leuk.', color: 'purple' },
        ],
        example: 'Vroeger woonde ik in Utrecht. Ik heb daar gestudeerd. Het was leuk.',
        exampleEn: 'I used to live in Utrecht. I studied there. It was fun.',
      },
      { check: chk('Welke zin geeft achtergrond?', ['Ik woonde in Utrecht.', 'Ik heb daar gestudeerd.'], 0) },
    ),
  ],
  36: [
    c(
      'ER IS / ER ZIJN',
      'Er is singular, er zijn plural',
      'Use er is with one thing and er zijn with more things: Er is een winkel. Er zijn twee winkels. Er is always the subject placeholder.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Er is twee winkels.', right: 'Er zijn twee winkels.' },
          { wrong: 'Er zijn een winkel.', right: 'Er is een winkel.' },
          { wrong: 'Er is veel mensen.', right: 'Er zijn veel mensen.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Er zijn veel mensen in de stad.', 'Er is veel mensen in de stad.'], 0) },
    ),
  ],
  39: [
    c(
      'ER + PREPOSITION',
      'Erover, ermee, eraan',
      'For a thing after a preposition, combine er + preposition: erover (about it), ermee (with it), eraan (to it). For a person, use the preposition + hem/haar: over hem, met haar.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik denk over het na.', right: 'Ik denk erover na.' },
          { wrong: 'Ik praat met hem erover.', right: 'Ik praat er met hem over.' },
          { wrong: 'Ik wacht op het.', right: 'Ik wacht erop.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Ik denk erover na.', 'Ik denk over na.'], 0) },
    ),
  ],
  42: [
    c(
      'RELATIVE DIE / DAT',
      'De → die, het → dat',
      'Connect extra information with die or dat: de man die daar woont, het huis dat ik koop, de mensen die komen. After a preposition use wie for people.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'de man dat daar woont', right: 'de man die daar woont' },
          { wrong: 'het huis die ik koop', right: 'het huis dat ik koop' },
          { wrong: 'de mensen dat komen', right: 'de mensen die komen' },
        ],
      },
      { check: chk('Welk woord past? "Het boek ___ ik lees is goed."', ['dat', 'die'], 0, 'Boek is het-word, so use dat.') },
    ),
  ],
  43: [
    c(
      'WAT & WAAR + PREP',
      'Wat vs waar + preposition',
      'After alles, iets, niets, veel and het use wat: alles wat ik zie. For a thing with a preposition use waar + preposition: het boek waarover ik praat, de pen waarmee ik schrijf.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Alles die ik zie is nieuw.', right: 'Alles wat ik zie is nieuw.' },
          { wrong: 'De pen die ik mee schrijf.', right: 'De pen waarmee ik schrijf.' },
          { wrong: 'Het huis over waar ik praat.', right: 'Het huis waarover ik praat.' },
        ],
      },
      { check: chk('Welk woord past? "Iets ___ ik niet begrijp."', ['wat', 'dat'], 0, 'After iets use wat.') },
    ),
  ],
  44: [
    c(
      'RELATIVE + PREPOSITION',
      'Met wie, waarover',
      'People after a preposition: met wie, voor wie, over wie. Things: waar + preposition: waarmee, waarvoor, waarover. The preposition stays at the start of the relative phrase.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'de man wie ik praat', right: 'de man met wie ik praat' },
          { wrong: 'de vriendin waarmee ik bel', right: 'de vriendin met wie ik bel' },
          { wrong: 'het onderwerp waar wij over praten', right: 'het onderwerp waarover wij praten' },
        ],
      },
      { check: chk('Welke zin is goed?', ['De collega met wie ik werk is aardig.', 'De collega waarmee ik werk is aardig.'], 0, 'Collega is a person, so use met wie.') },
    ),
  ],
  46: [
    c(
      'RELATIVE REVIEW',
      'Relative clause rules',
      'Relative clauses have the verb at the end: de man die daar woont. Use die/dat for subjects, wie after prepositions for people, waar+prep for things. Extra information gets commas.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'de man die woont daar', right: 'de man die daar woont' },
          { wrong: 'Mijn broer die in Utrecht woont, is leraar.', right: 'Mijn broer, die in Utrecht woont, is leraar.' },
          { wrong: 'het huis waar in wij wonen', right: 'het huis waarin wij wonen' },
        ],
      },
      { check: chk('Welke zin is goed?', ['De fiets die ik heb gekocht, is oud.', 'De fiets dat ik heb gekocht, is oud.'], 0) },
    ),
  ],
  47: [
    c(
      'PASSIVE WORDEN',
      'Worden = process',
      'Passive with worden: the action happens. Het huis wordt gebouwd (the house is being built). Add the agent with door: Het huis wordt door een bedrijf gebouwd.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Het huis', color: 'blue' },
          { label: 'wordt', color: 'emerald' },
          { label: 'gebouwd.', color: 'purple' },
        ],
        example: 'Het huis wordt door een bedrijf gebouwd.',
        exampleEn: 'The house is being built by a company.',
      },
      { check: chk('Welke zin is passief?', ['De brief wordt verstuurd.', 'Ik stuur de brief.'], 0) },
    ),
  ],
  48: [
    c(
      'PASSIVE ZIJN',
      'Zijn = result',
      'Passive with zijn: the result is finished. De winkel is geopend (the shop is open). Compare: De winkel wordt geopend (the shop is being opened).',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'De deur wordt nu geopend → result: it is open.', right: 'De deur is nu geopend → result: it is open.' },
          { wrong: 'Het werk wordt klaar.', right: 'Het werk is klaar.' },
          { wrong: 'Ik ben gisteren door hem geholpen geworden.', right: 'Ik ben gisteren door hem geholpen.' },
        ],
      },
      { check: chk('Welke zin beschrijft het resultaat?', ['De weg is gerepareerd.', 'De weg wordt gerepareerd.'], 0) },
    ),
  ],
  52: [
    c(
      'OM TE + INFINITIVE',
      'Om ... te + infinitive',
      'Use om ... te + infinitive for a purpose (in order to): Ik ga naar de winkel om brood te kopen. With a separable verb: om mijn moeder op te bellen (te between prefix and verb).',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik ga naar de winkel voor brood kopen.', right: 'Ik ga naar de winkel om brood te kopen.' },
          { wrong: 'om op te bellen mijn moeder', right: 'om mijn moeder op te bellen' },
          { wrong: 'Zij komt om te helpen ons.', right: 'Zij komt om ons te helpen.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Ik leer Nederlands om in Nederland te werken.', 'Ik leer Nederlands om te werken in Nederland.'], 0) },
    ),
  ],
  54: [
    c(
      'ZITTEN/STAAN/LIGGEN TE',
      'Sitting, standing, lying + te',
      'For an action in progress, use zitten, staan, liggen or lopen + te + infinitive: Ik zit te lezen. Hij staat te wachten. De hond ligt te slapen.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik zit lezen.', right: 'Ik zit te lezen.' },
          { wrong: 'Hij staat wachten op de bus.', right: 'Hij staat op de bus te wachten.' },
          { wrong: 'De hond ligt slaapt.', right: 'De hond ligt te slapen.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Zij zit te werken.', 'Zij zit werken.'], 0) },
    ),
  ],
  57: [
    c(
      'ZOU POLITE REQUESTS',
      'Zou u / zou je + infinitive',
      'Make a request softer with zou + infinitive: Zou u mij kunnen helpen? Zou je dat willen doen? Add graag for a friendly tone.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Kunt u mij helpen? (neutral)', right: 'Zou u mij kunnen helpen? (polite)' },
          { wrong: 'Zou je willen dat doen?', right: 'Zou je dat willen doen?' },
          { wrong: 'Zou u kunnen mij helpen?', right: 'Zou u mij kunnen helpen?' },
        ],
      },
      { check: chk('Welke vraag is het meest beleefd?', ['Zou u mij kunnen helpen?', 'Help mij.'], 0) },
    ),
  ],
  58: [
    c(
      'HYPOTHETICAL WOULD',
      'Als + past, zou + infinitive',
      'For an unreal or imagined situation: Als ik rijk was, zou ik een huis kopen. If the situation is about the past: Als ik tijd had gehad, zou ik gekomen zijn.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Als ik rijk ben, zou ik een huis kopen.', right: 'Als ik rijk was, zou ik een huis kopen.' },
          { wrong: 'Als ik tijd zou hebben, ik zou komen.', right: 'Als ik tijd had, zou ik komen.' },
          { wrong: 'Ik zou kopen een huis.', right: 'Ik zou een huis kopen.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Als ik jou was, zou ik dat doen.', 'Als ik jou ben, zou ik dat doen.'], 0) },
    ),
  ],
  59: [
    c(
      'REFLEXIVE FEELINGS',
      'Me, je, zich, ons',
      'Reflexive verbs use me, je, zich, ons, jullie: ik voel me moe, hij herinnert zich dat, wij vervelen ons. The pronoun matches the subject.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik voel mij niet lekker?', right: 'Ik voel me niet lekker.' },
          { wrong: 'Hij voelt hem goed.', right: 'Hij voelt zich goed.' },
          { wrong: 'Wij voelen hun moe.', right: 'Wij voelen ons moe.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Zij voelt zich blij.', 'Zij voelt haar blij.'], 0) },
    ),
  ],
  64: [
    c(
      'AT THE DOCTOR',
      'Symptoms and advice',
      'Say what is wrong: Ik heb koorts / hoofdpijn / buikpijn. The doctor gives advice: U moet uitrusten. U moet veel water drinken. Neem tweemaal daags een pil.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik heb pijn in mijn hoofd → Ik heb koorts.', right: 'Ik heb pijn in mijn hoofd → Ik heb hoofdpijn.' },
          { wrong: 'U moet rusten uit.', right: 'U moet uitrusten.' },
          { wrong: 'Ik ben ziek sinds drie dagen.', right: 'Ik ben al drie dagen ziek.' },
        ],
      },
      { check: chk('Wat zeg je bij de dokter?', ['Ik heb hoofdpijn.', 'Ik ben hoofdpijn.'], 0) },
    ),
  ],
  66: [
    c(
      'WEL & TOCH',
      'Small words, big meaning',
      'wel = indeed / at least (Ik heb wel tijd). toch = after all / anyway / but (Het is toch klaar? Kom toch binnen). Soften a no: Niet vandaag, wel morgen.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik heb geen tijd, maar ik heb tijd voor koffie.', right: 'Ik heb geen tijd, maar ik heb wel tijd voor koffie.' },
          { wrong: 'Toch is klaar?', right: 'Het is toch klaar?' },
          { wrong: 'Kom binnen toch!', right: 'Kom toch binnen!' },
        ],
      },
      { check: chk('Wat betekent "Kom toch binnen"?', ['Come in, won\'t you?', 'Do not come in.'], 0) },
    ),
  ],
  67: [
    c(
      'EENS, EVEN & MAAR',
      'Soften a request',
      'eens = once / just (Kom eens hier). even = briefly (Wacht even). maar = just / why don\'t you (Doe maar). These words make a request friendly, not rude.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Kom eens hier.', color: 'blue' },
          { label: 'Wacht even.', color: 'emerald' },
          { label: 'Doe maar.', color: 'purple' },
        ],
        example: 'Kun je even helpen?',
        exampleEn: 'Can you help for a moment?',
      },
      { check: chk('Welke zin klinkt vriendelijk?', ['Wacht even.', 'Wacht.'], 0) },
    ),
  ],
  72: [
    c(
      'DOUBLE INFINITIVE',
      'Modal + two infinitives',
      'With a modal in the perfect tense, use hebben + infinitive + infinitive: Ik heb moeten werken. Hij had willen komen. Ze heeft het niet kunnen doen.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik heb moeten gewerkt.', right: 'Ik heb moeten werken.' },
          { wrong: 'Hij had gewild komen.', right: 'Hij had willen komen.' },
          { wrong: 'Ze heeft niet gekund doen.', right: 'Ze heeft het niet kunnen doen.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Ik heb niet kunnen komen.', 'Ik heb niet gekund komen.'], 0) },
    ),
  ],
  77: [
    c(
      'CONTRACTIONS',
      'Fast Dutch in writing',
      'Dutch often shortens small words: \'t = het, \'k = ik, d\'r = er / haar, \'s = eens, ie = hij. In formal writing, write the full form.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: "Ik heb 't boek niet.", right: "Ik heb het boek niet." },
          { wrong: "Ik heb 't niet gezien.", right: "Ik heb het niet gezien." },
          { wrong: "Kom 's hier.", right: "Kom eens hier." },
        ],
      },
      { check: chk('Wat is de volledige vorm van "\'t"?', ['het', 'dat'], 0) },
    ),
  ],
  79: [
    c(
      'SHOW SHADOWING',
      'Copy rhythm and melody',
      'Shadowing step by step: listen once without text, then listen and repeat sentence by sentence, copy the rhythm and melody, and record yourself. Compare your recording with the audio.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Listen', color: 'sky' },
          { label: 'Repeat', color: 'emerald' },
          { label: 'Copy rhythm', color: 'purple' },
          { label: 'Record', color: 'orange' },
        ],
        example: 'Luister, herhaal en neem jezelf op.',
        exampleEn: 'Listen, repeat and record yourself.',
      },
      { check: chk('Wat is de eerste stap?', ['Luisteren zonder tekst.', 'Hardop voorlezen.'], 0) },
    ),
  ],
  80: [
    c(
      'BRUGKLAS',
      'Teen talk at school',
      'Useful school words: de brugklas, het huiswerk, de leraar, het vak, de toets. Teen reactions: Vet! / Saai! / Snap je? / Doe normaal.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik heb veel huiswerk van wiskunde.', right: 'Ik heb veel huiswerk voor wiskunde.' },
          { wrong: 'Snap je het? = Do you sleep?', right: 'Snap je het? = Do you understand?' },
          { wrong: 'Vet! = Gross!', right: 'Vet! = Cool!' },
        ],
      },
      { check: chk('Wat betekent "Snap je?"', ['Do you understand?', 'Do you sleep?'], 0) },
    ),
  ],
  81: [
    c(
      'PARENT HUMOUR',
      'Tone at the school gate',
      'Dutch parent talk is direct with a wink: Het is weer gezellig. Irony is common, so listen for the tone and the smile. Useful words: de school, de moeder, de leraar, het kind.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Het is weer gezellig. (said with a sigh)', right: 'Het is weer gezellig. (said with a sigh) = Here we go again.' },
          { wrong: 'Doe je best! = Do your worst!', right: 'Doe je best! = Do your best!' },
          { wrong: 'Wat een feest! = What a party!', right: 'Wat een feest! (ironic) = What a disaster.' },
        ],
      },
      { check: chk('Wat betekent "Het is weer gezellig" met een zucht?', ['Here we go again.', 'I am having a great time.'], 0) },
    ),
  ],
  82: [
    c(
      'BOVENDIEN & DESONDANKS',
      'Connectors + inversion',
      'bovendien = moreover / besides. desondanks = nevertheless. Both start a sentence and push the verb forward: Bovendien is het goedkoop. Desondanks ga ik niet.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Bovendien het is goedkoop.', right: 'Bovendien is het goedkoop.' },
          { wrong: 'Desondanks ik ga niet.', right: 'Desondanks ga ik niet.' },
          { wrong: 'Het is duur. Bovendien, het is ver.', right: 'Het is duur. Bovendien is het ver.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Desondanks blijf ik thuis.', 'Desondanks ik blijf thuis.'], 0) },
    ),
  ],
  83: [
    c(
      'TENZIJ, HOEWEL & ONDANKS',
      'Subclause vs preposition',
      'tenzij = unless, hoewel = although. Both start a subclause with the verb at the end: Tenzij je ziek bent, kom ik. hoewel hij moe is. ondanks = despite + noun: ondanks de regen.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Tenzij je bent ziek, kom ik.', right: 'Tenzij je ziek bent, kom ik.' },
          { wrong: 'Hoewel hij is moe, werkt hij.', right: 'Hoewel hij moe is, werkt hij.' },
          { wrong: 'Ondanks het regent, ga ik.', right: 'Ondanks de regen ga ik.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Ondanks de regen gaan wij wandelen.', 'Ondanks het regent gaan wij wandelen.'], 0) },
    ),
  ],
  84: [
    c(
      'U VS JE',
      'Formal and informal you',
      'Use u with strangers, shops, the doctor and official mail. Use je with friends, family, children and most colleagues. Keep the verb form that goes with u: Heeft u een vraag? Kunt u mij helpen?',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Heb jij een vraag? (to a stranger)', right: 'Heeft u een vraag? (to a stranger)' },
          { wrong: 'Kun u mij helpen?', right: 'Kunt u mij helpen?' },
          { wrong: 'Beste Jan, Hoe gaat het met u?', right: 'Beste Jan, Hoe gaat het met je?' },
        ],
      },
      { check: chk('Welke zin past in een formele e-mail?', ['Kunt u mij helpen?', 'Kun je me helpen?'], 0) },
    ),
  ],
  87: [
    c(
      'EXAM READING',
      'Read for evidence',
      'Exam reading in four steps: read the question first, skim the text for the topic, find the sentence with the answer and check it against the question. Do not translate every word.',
      {
        type: 'formula_pills',
        pills: [
          { label: '1. Question', color: 'blue' },
          { label: '2. Skim', color: 'sky' },
          { label: '3. Evidence', color: 'emerald' },
          { label: '4. Check', color: 'purple' },
        ],
        example: 'Lees eerst de vraag en zoek dan de zin met het antwoord.',
        exampleEn: 'Read the question first, then find the sentence with the answer.',
      },
      { check: chk('Wat doe je eerst?', ['De vraag lezen.', 'Alle woorden vertalen.'], 0) },
    ),
  ],
  90: [
    c(
      'ORAL EXAM DEBATE',
      'Opinion, reason, example',
      'Build every spoken answer in five beats: opinion (Ik vind dat...), reason (omdat...), example (bijvoorbeeld...), concession (Hoewel...), conclusion (Daarom...). Keep going for 30 seconds.',
      {
        type: 'formula_pills',
        pills: [
          { label: 'Ik vind dat...', color: 'blue' },
          { label: 'omdat...', color: 'emerald' },
          { label: 'bijvoorbeeld...', color: 'sky' },
          { label: 'Hoewel...', color: 'orange' },
          { label: 'Daarom...', color: 'purple' },
        ],
        example: 'Ik vind dat fietsen beter is, omdat het gezond is. Hoewel het regent, ga ik toch op de fiets.',
        exampleEn: 'I think cycling is better because it is healthy. Although it rains, I still go by bike.',
      },
      { check: chk('Welk woord geeft een tegenstelling?', ['Hoewel', 'Daarom'], 0) },
    ),
  ],
  // END
};
