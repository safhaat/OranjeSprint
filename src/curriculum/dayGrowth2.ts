// Per-day growth, Days 21–40: second paragraph, third check and two extra listening turns.
import type { DayGrowth } from './dayGrowth1';

export const GROWTH_2: Record<number, DayGrowth> = {
  21: {
    reading2: 'Vorig jaar zijn wij naar Portugal geweest. Wij zijn met de trein gereisd en wij zijn daar tien dagen gebleven. De kinderen zijn vaak naar het strand geweest.',
    check: { before: 'Wij zijn tien dagen', after: '.', options: ['gebleven', 'geweest', 'gegaan'], answer: 'gebleven', translation: 'We stayed for ten days.' },
    listening: [
      { speaker: 'A', text: 'Ben je ooit naar het buitenland geweest?', translation: 'Have you ever been abroad?' },
      { speaker: 'B', text: 'Ja, ik ben twee keer in Spanje geweest.', translation: 'Yes, I have been to Spain twice.' },
    ],
    vocab: [{ nl: 'buitenland', en: 'abroad', ar: 'الخارج', article: 'het' }],
  },
  22: {
    reading2: 'Ik heb de hele week hard gewerkt. Ik heb veel kranten gelezen en veel brieven geschreven. Gisteren heb ik opeens besloten dat ik een dag vrij neem.',
    check: { before: 'Ik heb veel brieven', after: '.', options: ['geschreven', 'schreef', 'schrijven'], answer: 'geschreven', translation: 'I wrote many letters.' },
    listening: [
      { speaker: 'A', text: 'Heb je de rekening betaald?', translation: 'Have you paid the bill?' },
      { speaker: 'B', text: 'Ja, ik heb hem maandag betaald.', translation: 'Yes, I paid it on Monday.' },
    ],
  },
  23: {
    reading2: 'Mijn vader heeft vroeger in een bakkerij gewerkt. Hij is daar toen hij twaalf was al begonnen. Hij heeft vijftig jaar brood gebakken en hij is nooit vergeten hoe dat moest.',
    check: { before: 'Hij heeft brood', after: '.', options: ['gebakken', 'bakken', 'bakte'], answer: 'gebakken', translation: 'He baked bread.' },
    listening: [
      { speaker: 'A', text: 'Wat heb je gegeten?', translation: 'What did you eat?' },
      { speaker: 'B', text: 'Ik heb vis gegeten met groenten.', translation: 'I ate fish with vegetables.' },
    ],
    vocab: [{ nl: 'bakkerij', en: 'bakery', ar: 'فرن', article: 'de' }],
  },
  24: {
    reading2: 'Zaterdag heb ik een drukke dag gehad. Eerst heb ik mijn zus opgehaald en daarna zijn wij naar de markt gegaan. Onderweg zijn wij een oude vriend tegengekomen. Hij heeft ons uitgenodigd voor zijn verjaardag.',
    check: { before: 'Wij zijn een oude vriend', after: '.', options: ['tegengekomen', 'ontmoet', 'gezien'], answer: 'tegengekomen', translation: 'We ran into an old friend.' },
    listening: [
      { speaker: 'A', text: 'En wat is er daarna gebeurd?', translation: 'And what happened after that?' },
      { speaker: 'B', text: 'Wij zijn naar huis gegaan en hebben gegeten.', translation: 'We went home and ate.' },
    ],
    vocab: [{ nl: 'tegenkomen', en: 'to run into', ar: 'يقابل بالصدفة', article: null }],
  },
  25: {
    reading2: 'Toen ik klein was, woonde ik bij mijn oma. Wij hadden geen koelkast, dus kochten wij elke dag vers brood. Ik vond dat heel gewoon. Nu zie ik pas hoe bijzonder dat was.',
    check: { before: 'Toen ik klein was,', after: 'ik bij mijn oma.', options: ['woonde', 'woon', 'wonen'], answer: 'woonde', translation: 'When I was little, I lived with my grandmother.' },
    listening: [
      { speaker: 'A', text: 'Hoe was het vroeger?', translation: 'What was it like in the past?' },
      { speaker: 'B', text: 'Het was stiller en het leven was langzamer.', translation: 'It was quieter and life was slower.' },
    ],
    vocab: [{ nl: 'koelkast', en: 'fridge', ar: 'تلاجة', article: 'de' }],
  },
  26: {
    reading2: 'Ik kwam te laat op het station en ik kon de trein niet halen. Er waren vijftien minuten vertraging. Ik moest tien minuten wachten en wilde bijna naar huis gaan.',
    check: { before: 'Ik', after: 'te laat op het station.', options: ['kwam', 'kom', 'gekomen'], answer: 'kwam', translation: 'I arrived at the station too late.' },
    listening: [
      { speaker: 'A', text: 'Waarom kwam je zo laat?', translation: 'Why did you come so late?' },
      { speaker: 'B', text: 'De bus kwam niet en ik wilde niet lopen.', translation: 'The bus did not come and I did not want to walk.' },
    ],
  },
  27: {
    reading2: 'Toen ik twintig was, wilde ik naar zee gaan. Ik had weinig geld, dus bleef ik thuis. Nu heb ik een baan en zou ik graag met het hele gezin reizen.',
    check: { before: 'Ik wilde toen naar', after: 'gaan.', options: ['zee', 'huis', 'school'], answer: 'zee', translation: 'I wanted to go to the sea then.' },
    listening: [
      { speaker: 'A', text: 'Wat zou je graag doen?', translation: 'What would you like to do?' },
      { speaker: 'B', text: 'Ik zou graag op een boot willen varen.', translation: 'I would like to sail a boat.' },
    ],
    vocab: [{ nl: 'boot', en: 'boat', ar: 'مركب', article: 'de' }],
  },
  28: {
    reading2: 'Wij zijn zes maanden geleden uit Egypte gekomen. Eerst vond ik alles moeilijk: de taal, de winkels, het weer. Nu heb ik vrienden en ik voel mij hier thuis.',
    check: { before: 'Eerst', after: 'ik alles moeilijk.', options: ['vond', 'vind', 'gevonden'], answer: 'vond', translation: 'At first I found everything difficult.' },
    listening: [
      { speaker: 'A', text: 'Hoe ging het in het begin?', translation: 'How did it go at first?' },
      { speaker: 'B', text: 'Het was zwaar, maar nu gaat het goed.', translation: 'It was hard, but now it is going well.' },
    ],
  },
  29: {
    reading2: 'Ik blijf vandaag thuis, want ik voel mij niet lekker. Ik heb geen koorts, dus wil ik eerst slapen. Omdat ik morgen een afspraak heb, ga ik vanavond goed uitrusten.',
    check: { before: 'Ik wil eerst slapen,', after: 'ik geen koorts heb.', options: ['omdat', 'want', 'maar'], answer: 'omdat', translation: 'I want to sleep first because I have no fever.' },
    listening: [
      { speaker: 'A', text: 'Waarom blijf je thuis?', translation: 'Why are you staying home?' },
      { speaker: 'B', text: 'Ik heb hoofdpijn, dus ik ga rusten.', translation: 'I have a headache, so I am going to rest.' },
    ],
  },
  30: {
    reading2: 'Als het morgen regent, ga ik niet naar de markt. Ik hoop dat het droog blijft, want ik wil verse vis kopen. Terwijl ik wacht, maak ik een boodschappenlijstje.',
    check: { before: 'Als het morgen', after: ', ga ik niet naar de markt.', options: ['regent', 'regen', 'geregend'], answer: 'regent', translation: 'If it rains tomorrow, I will not go to the market.' },
    listening: [
      { speaker: 'A', text: 'Wat doe je als het regent?', translation: 'What do you do if it rains?' },
      { speaker: 'B', text: 'Dan blijf ik thuis en lees ik een boek.', translation: 'Then I stay home and read a book.' },
    ],
    vocab: [{ nl: 'vers', en: 'fresh', ar: 'طازج', article: null }],
  },
  31: {
    reading2: 'Ik moet de vergadering afzeggen, omdat ik pas om drie uur klaar ben. Ik hoop dat mijn collega het kan overnemen. Als het niet lukt, moet de baas het maar weten.',
    check: { before: 'Ik ben pas om drie uur', after: '.', options: ['klaar', 'klaars', 'klaarna'], answer: 'klaar', translation: 'I will only be finished at three.' },
    listening: [
      { speaker: 'A', text: 'Waarom heb je de vergadering afgezegd?', translation: 'Why did you cancel the meeting?' },
      { speaker: 'B', text: 'Omdat ik te laat klaar ben.', translation: 'Because I will finish too late.' },
    ],
  },
  32: {
    reading2: 'Als je morgen tijd hebt, kun je mij bellen voordat je komt. Ik heb de hele ochtend vrij, dus ik ben thuis. Je moet alleen even zeggen hoe laat je denkt te komen.',
    check: { before: 'Ik ben thuis', after: 'je komt.', options: ['voordat', 'nadat', 'zodra'], answer: 'voordat', translation: 'I will be home before you come.' },
    listening: [
      { speaker: 'A', text: 'Ik kom wat later, oké?', translation: 'I will come a bit later, okay?' },
      { speaker: 'B', text: 'Prima, maar bel even voordat je vertrekt.', translation: 'Fine, but call before you leave.' },
    ],
  },
  33: {
    reading2: 'Wij hebben een klein huis aan het water. Het is duur voor deze buurt, maar het is rustig en licht. De vorige bewoners woonden er tien jaar. Zij zeiden dat de buren erg vriendelijk zijn.',
    check: { before: 'Wij hebben een', after: 'huis.', options: ['klein', 'kleine', 'kleins'], answer: 'klein', translation: 'We have a small house.' },
    listening: [
      { speaker: 'A', text: 'Hoe is het nieuwe huis?', translation: 'How is the new house?' },
      { speaker: 'B', text: 'Het is een oud maar gezellig huis.', translation: 'It is an old but cosy house.' },
    ],
    vocab: [{ nl: 'bewoner', en: 'resident', ar: 'ساكن', article: 'de' }],
  },
  34: {
    reading2: 'De trein is sneller dan de bus, maar de bus is goedkoper. Ik neem liever de fiets, want die is het goedkoopst en ook gezond. Wat vind jij het beste?',
    check: { before: 'De bus is', after: 'dan de trein.', options: ['goedkoper', 'duurder', 'sneller'], answer: 'goedkoper', translation: 'The bus is cheaper than the train.' },
    listening: [
      { speaker: 'A', text: 'Wat is het snelste?', translation: 'What is the fastest?' },
      { speaker: 'B', text: 'De fiets, als het niet regent.', translation: 'The bicycle, when it is not raining.' },
    ],
  },
  35: {
    reading2: 'Vorig jaar ben ik alleen naar Turkije geweest. In het begin was ik bang, omdat ik niemand kende. Na drie dagen had ik vrienden en heb ik de beste week van mijn leven gehad. Daarna ben ik nog twee keer teruggegaan.',
    check: { before: 'In het begin was ik', after: '.', options: ['bang', 'moe', 'blij'], answer: 'bang', translation: 'At first I was afraid.' },
    listening: [
      { speaker: 'A', text: 'Wat was het hoogtepunt van je reis?', translation: 'What was the highlight of your trip?' },
      { speaker: 'B', text: 'Toen ik na een lange dag de zee zag.', translation: 'When I saw the sea after a long day.' },
    ],
    vocab: [{ nl: 'bang', en: 'afraid', ar: 'خايف', article: null }],
  },
  36: {
    reading2: 'Er is in de kamer plaats voor een groot bed en een kast. Er zijn twee ramen, dus er is veel licht. Er is helaas geen balkon, maar er is wel een tuin.',
    check: { before: 'Er', after: 'twee ramen in de kamer.', options: ['zijn', 'is', 'heeft'], answer: 'zijn', translation: 'There are two windows in the room.' },
    listening: [
      { speaker: 'A', text: 'Is er een balkon?', translation: 'Is there a balcony?' },
      { speaker: 'B', text: 'Nee, maar er is een gezamenlijke tuin.', translation: 'No, but there is a shared garden.' },
    ],
    vocab: [{ nl: 'gezamenlijk', en: 'shared', ar: 'مشترك', article: null }],
  },
  37: {
    reading2: 'Er staat een bank bij het raam en er liggen drie kussens op de vloer. Er hangt een grote lamp boven de tafel. Er woont ook een kat in dit huis.',
    check: { before: 'Er', after: 'een lamp boven de tafel.', options: ['hangt', 'ligt', 'staat'], answer: 'hangt', translation: 'A lamp hangs above the table.' },
    listening: [
      { speaker: 'A', text: 'Waar staat de bank?', translation: 'Where is the sofa?' },
      { speaker: 'B', text: 'De bank staat bij het raam.', translation: 'The sofa is by the window.' },
    ],
    vocab: [{ nl: 'kussen', en: 'cushion', ar: 'كوشة', article: 'het' }],
  },
  38: {
    reading2: 'Ik heb veel boeken, maar ik heb er nog nooit een weggegooid. Hoeveel boeken heb jij? Ik heb er nu ongeveer honderd. Samen hebben wij er dus te veel.',
    check: { before: 'Ik heb er ongeveer', after: '.', options: ['honderd', 'honderdste', 'honderden'], answer: 'honderd', translation: 'I have about a hundred of them.' },
    listening: [
      { speaker: 'A', text: 'Hoeveel eieren heb je nodig?', translation: 'How many eggs do you need?' },
      { speaker: 'B', text: 'Ik heb er zes nodig.', translation: 'I need six of them.' },
    ],
    vocab: [{ nl: 'weggooien', en: 'to throw away', ar: 'يرمي', article: null }],
  },
  39: {
    reading2: 'Ik maak mij wel een beetje zorgen over de verhuizing. Ik weet niet waar ik rekening mee moet houden. Mijn vriend zegt dat ik erop moet vertrouwen dat het goed komt. Ik denk er nog even over na.',
    check: { before: 'Ik maak mij zorgen', after: 'de verhuizing.', options: ['over', 'aan', 'op'], answer: 'over', translation: 'I am a bit worried about the move.' },
    listening: [
      { speaker: 'A', text: 'Waar denk je aan?', translation: 'What are you thinking about?' },
      { speaker: 'B', text: 'Aan de verhuizing. Ik ben er zenuwachtig over.', translation: 'About the move. I am nervous about it.' },
    ],
    vocab: [{ nl: 'zenuwachtig', en: 'nervous', ar: 'متوتر', article: null }],
  },
  40: {
    reading2: 'Waar moet ik op letten als ik een huis zoek? Waarmee kan ik het beste beginnen? Weet u waarover de buurtbewoners klagen? Ik wil het liever van tevoren weten.',
    check: { before: 'Waar moet ik op', after: '?', options: ['letten', 'leten', 'geletten'], answer: 'letten', translation: 'What should I pay attention to?' },
    listening: [
      { speaker: 'A', text: 'Waar klaagt de buurt over?', translation: 'What does the neighbourhood complain about?' },
      { speaker: 'B', text: 'Over de wegwerkzaamheden en het lawaai.', translation: 'About the roadworks and the noise.' },
    ],
    vocab: [
      { nl: 'buurtbewoner', en: 'local resident', ar: 'ساكن في الحي', article: 'de' },
      { nl: 'lawaai', en: 'noise', ar: 'دوشة', article: 'het' },
    ],
  },
};
