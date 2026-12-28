// Per-day growth, Days 61–75: B1 input at 60–95 words. Each paragraph sets up the day's structure
// twice and ends with a sentence the learner can reuse in the boss dialogue.
import type { DayGrowth } from './dayGrowth1';

export const GROWTH_4: Record<number, DayGrowth> = {
  61: {
    reading2: 'Ik zou mij daar niet zo druk over maken. Als ik jou was, zou ik het gewoon eerlijk zeggen. Je hoeft je niet te schamen, want iedereen vergist zich wel eens. Achteraf zou je blij zijn dat je het meteen hebt opgelost.',
    check: { before: 'Je hoeft je niet te', after: '.', options: ['schamen', 'schaamt', 'geschaamd'], answer: 'schamen', translation: 'You do not need to be ashamed.' },
    listening: [
      { speaker: 'A', text: 'Zou ik me zorgen maken?', translation: 'Should I worry?' },
      { speaker: 'B', text: 'Nee, ik zou me er niet druk over maken.', translation: 'No, I would not worry about it.' },
    ],
    vocab: [{ nl: 'eerlijk', en: 'honest', ar: 'بصراحة', article: null }],
  },
  62: {
    reading2: 'Ik huur nu drie jaar een appartement en ik heb nog nooit problemen gehad. De verwarming wordt elk jaar gecontroleerd en de lekkage van vorig jaar is snel gerepareerd. Als er iets stuk is, kan ik de huurbaas bellen. Hij reageert altijd binnen een dag.',
    check: { before: 'Als er iets stuk is, kan ik de', after: 'bellen.', options: ['huurbaas', 'makelaar', 'buurman'], answer: 'huurbaas', translation: 'If something is broken, I can call the landlord.' },
    listening: [
      { speaker: 'A', text: 'Is de verwarming al gemaakt?', translation: 'Has the heating been fixed yet?' },
      { speaker: 'B', text: 'Ja, de monteur is gisteren geweest.', translation: 'Yes, the mechanic came yesterday.' },
    ],
    vocab: [
      { nl: 'appartement', en: 'apartment', ar: 'شقة', article: 'het' },
      { nl: 'stuk', en: 'broken', ar: 'بايظ', article: null },
    ],
  },
  63: {
    reading2: 'Ik heb vorige week op een vacature gereageerd. Het is een baan waarvoor je Nederlands en Engels moet spreken. Ik heb mijn cv opgestuurd en ik ben uitgenodigd voor een gesprek. Als het gesprek goed gaat, kan ik volgende maand beginnen.',
    check: { before: 'Ik ben uitgenodigd voor een', after: '.', options: ['gesprek', 'contract', 'salaris'], answer: 'gesprek', translation: 'I have been invited for an interview.' },
    listening: [
      { speaker: 'A', text: 'Heb je al iets van het bedrijf gehoord?', translation: 'Have you heard from the company yet?' },
      { speaker: 'B', text: 'Ja, ik heb volgende week een gesprek.', translation: 'Yes, I have an interview next week.' },
    ],
    vocab: [
      { nl: 'reageren op', en: 'to respond to', ar: 'يرد على', article: null },
      { nl: 'bedrijf', en: 'company', ar: 'شركة', article: 'het' },
    ],
  },
  64: {
    reading2: 'Ik heb sinds maandag last van mijn keel en ik hoest veel. De dokter zegt dat ik een paar dagen moet rusten en veel water moet drinken. Ik heb een recept gekregen voor medicijnen. Als het na een week niet beter is, moet ik terugkomen.',
    check: { before: 'De dokter zegt dat ik een paar dagen moet', after: '.', options: ['rusten', 'rust', 'gerust'], answer: 'rusten', translation: 'The doctor says I must rest for a few days.' },
    listening: [
      { speaker: 'A', text: 'Wat zegt de dokter?', translation: 'What does the doctor say?' },
      { speaker: 'B', text: 'Dat ik veel water moet drinken en moet rusten.', translation: 'That I must drink a lot of water and rest.' },
    ],
    vocab: [{ nl: 'last hebben van', en: 'to suffer from', ar: 'عنده وجع في', article: null }],
  },
  65: {
    reading2: 'Ik bel de huurbaas over de verwarming. Er is iets mis met de ketel, want het water wordt niet warm. Ik heb er al naar laten kijken, maar het probleem is nog niet opgelost. Zou u een monteur kunnen sturen? Ik wil graag weten wanneer dat kan.',
    check: { before: 'Er is iets mis met de', after: '.', options: ['ketel', 'huur', 'sleutel'], answer: 'ketel', translation: 'Something is wrong with the boiler.' },
    listening: [
      { speaker: 'A', text: 'Wat is er precies aan de hand?', translation: 'What exactly is going on?' },
      { speaker: 'B', text: 'De verwarming wordt niet warm, ook al staat hij aan.', translation: 'The heating does not get warm, even though it is on.' },
    ],
    vocab: [{ nl: 'ketel', en: 'boiler', ar: 'سخّان', article: 'de' }],
  },
  66: {
    reading2: 'Ik vind het wel een goed idee, maar ik heb toch mijn twijfels. Het is wel goedkoper, toch kost het uiteindelijk meer tijd. Ik heb het er gisteren met mijn collega over gehad en hij was het eigenlijk met mij eens. Wij doen het toch maar op de oude manier.',
    check: { before: 'Het is wel goedkoper,', after: 'kost het meer tijd.', options: ['toch', 'wel', 'eens'], answer: 'toch', translation: 'It is cheaper, yet it costs more time.' },
    listening: [
      { speaker: 'A', text: 'Ben je het daarmee eens?', translation: 'Do you agree with that?' },
      { speaker: 'B', text: 'Eigenlijk wel, maar toch heb ik twijfels.', translation: 'Actually yes, but I still have doubts.' },
    ],
    vocab: [{ nl: 'twijfel', en: 'doubt', ar: 'شك', article: 'de' }],
  },
  67: {
    reading2: 'Kom je even binnen? Ik wil je iets laten zien. Wacht even, ik pak het erbij. Zeg het maar als je het niet begrijpt. Doe maar rustig aan, wij hebben alle tijd.',
    check: { before: 'Wacht', after: ', ik pak het erbij.', options: ['even', 'eens', 'maar'], answer: 'even', translation: 'Wait a moment, I will get it.' },
    listening: [
      { speaker: 'A', text: 'Mag ik even iets vragen?', translation: 'May I ask something for a moment?' },
      { speaker: 'B', text: 'Ja hoor, zeg het maar.', translation: 'Sure, go ahead.' },
    ],
  },
  68: {
    reading2: 'Ik heb gisteren de hele dag gewerkt, hoor. Toch heb ik nog gekookt ook. Eigenlijk wilde ik alleen maar slapen, maar ja. Volgens mij heb ik het toch wel goed gedaan, zeg.',
    check: { before: 'Volgens mij heb ik het toch wel goed', after: ', zeg.', options: ['gedaan', 'doen', 'deed'], answer: 'gedaan', translation: 'I think I did it well, you know.' },
    listening: [
      { speaker: 'A', text: 'Ga je nog mee?', translation: 'Are you coming along?' },
      { speaker: 'B', text: 'Nee joh, ik ben eigenlijk heel moe.', translation: 'No mate, I am actually really tired.' },
    ],
  },
  69: {
    reading2: 'Ik doe dat gewoon altijd zo, het werkt voor mij. Nou ja, het is niet de beste manier, maar het is wel simpel. Gewoon beginnen en niet te veel nadenken. Dat is eigenlijk het hele geheim.',
    check: { before: 'Ik doe dat', after: 'altijd zo.', options: ['gewoon', 'even', 'toch'], answer: 'gewoon', translation: 'I simply always do it that way.' },
    listening: [
      { speaker: 'A', text: 'Hoe los je dat op?', translation: 'How do you solve that?' },
      { speaker: 'B', text: 'Gewoon doen, niet te lang nadenken.', translation: 'Just do it, do not think too long.' },
    ],
  },
  70: {
    reading2: 'Wij zaten gisteren met vier collega\'s te praten en opeens zei iemand iets grappigs. Iedereen begon te lachen, behalve één iemand die het niet snapte. Toen heeft iemand het hem uitgelegd. Daarna ging het gesprek gewoon verder.',
    check: { before: 'Daarna ging het gesprek gewoon', after: '.', options: ['verder', 'verderop', 'ver'], answer: 'verder', translation: 'After that the conversation simply continued.' },
    listening: [
      { speaker: 'A', text: 'Had je het door?', translation: 'Did you catch it?' },
      { speaker: 'B', text: 'Nee, ik begreep de grap niet meteen.', translation: 'No, I did not get the joke straight away.' },
    ],
    vocab: [{ nl: 'meteen', en: 'straight away', ar: 'على طول', article: null }],
  },
  71: {
    reading2: 'Zij is altijd heel direct, maar het is niet onaardig bedoeld. Als zij zegt dat je iets beter anders kunt doen, bedoelt zij dat vriendelijk. Ik ben eraan gewend geraakt. Het is juist fijn, want je weet altijd waar je aan toe bent.',
    check: { before: 'Het is niet onaardig', after: '.', options: ['bedoeld', 'bedoelen', 'bedoelt'], answer: 'bedoeld', translation: 'It is not meant unkindly.' },
    listening: [
      { speaker: 'A', text: 'Vond je dat niet bot?', translation: 'Did you not find that blunt?' },
      { speaker: 'B', text: 'Nee, zo bedoelde ze het niet.', translation: 'No, she did not mean it that way.' },
    ],
    vocab: [{ nl: 'eraan wennen', en: 'to get used to it', ar: 'يتعوّد عليه', article: null }],
  },
  72: {
    reading2: 'Ik had dat echt niet moeten zeggen. Ik had beter moeten nadenken voordat ik begon te praten. Nu blijkt dat zij het heel anders heeft begrepen. Ik zal het morgen proberen uit te leggen.',
    check: { before: 'Ik had beter moeten', after: '.', options: ['nadenken', 'nagedacht', 'denkt'], answer: 'nadenken', translation: 'I should have thought it over better.' },
    listening: [
      { speaker: 'A', text: 'Wat had je anders moeten doen?', translation: 'What should you have done differently?' },
      { speaker: 'B', text: 'Ik had eerst moeten luisteren.', translation: 'I should have listened first.' },
    ],
  },
  73: {
    reading2: 'Ik heb spijt van mijn beslissing. Ik had de auto niet moeten verkopen. Achteraf had ik beter kunnen wachten. Maar ja, ik kon toen niet weten dat de prijzen zo snel zouden stijgen.',
    check: { before: 'Ik heb', after: 'van mijn beslissing.', options: ['spijt', 'spijten', 'gespijt'], answer: 'spijt', translation: 'I regret my decision.' },
    listening: [
      { speaker: 'A', text: 'Heb je er spijt van?', translation: 'Do you regret it?' },
      { speaker: 'B', text: 'Ja, ik had het anders moeten doen.', translation: 'Yes, I should have done it differently.' },
    ],
    vocab: [{ nl: 'spijt hebben van', en: 'to regret', ar: 'ندمان على', article: null }],
  },
  74: {
    reading2: 'Ik heb mijn fiets laten maken en ik heb ook mijn keukenraam laten vervangen. De schilder is gisteren geweest en de loodgieter komt morgen. Ik laat alles in één keer doen, want dan ben ik er maar één keer mee bezig.',
    check: { before: 'Ik heb mijn fiets laten', after: '.', options: ['maken', 'gemaakt', 'maak'], answer: 'maken', translation: 'I had my bike fixed.' },
    listening: [
      { speaker: 'A', text: 'Wat heeft de schilder gedaan?', translation: 'What did the painter do?' },
      { speaker: 'B', text: 'Hij heeft de muren geschilderd.', translation: 'He painted the walls.' },
    ],
    vocab: [{ nl: 'in één keer', en: 'in one go', ar: 'مرة واحدة', article: null }],
  },
  75: {
    reading2: 'Als ik het toen anders had aangepakt, was het niet zo misgegaan. Ik had eerder moeten reageren en ik had meer moeten vragen. Achteraf zou ik hetzelfde opnieuw doen, behalve dat ene gesprek.',
    check: { before: 'Als ik het toen anders had aangepakt, was het niet zo', after: '.', options: ['misgegaan', 'misgaan', 'gaat'], answer: 'misgegaan', translation: 'If I had handled it differently, it would not have gone so wrong.' },
    listening: [
      { speaker: 'A', text: 'Zou je het opnieuw zo doen?', translation: 'Would you do it that way again?' },
      { speaker: 'B', text: 'Ja, maar ik zou eerder hebben gebeld.', translation: 'Yes, but I would have called earlier.' },
    ],
    vocab: [{ nl: 'aanpakken', en: 'to tackle', ar: 'يتعامل مع', article: null }],
  },
};
