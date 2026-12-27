// Kit registry + boss personas for the offline lesson builder.
import type { PhaseId, SpeakingBlock } from '../types';
import type { Kit } from './kitTypes';
import { KIT_DE_HET, KIT_MODALS, KIT_NIET_GEEN, KIT_NUMBERS_TIME, KIT_QUESTIONS, KIT_V2 } from './kitsA';
import { KIT_ADJECTIVES, KIT_BIJZIN, KIT_IMPERFECTUM, KIT_PERFECTUM, KIT_SEPARABLE } from './kitsB';
import { KIT_ER, KIT_INFINITIVE, KIT_PASSIVE, KIT_RELATIVE, KIT_ZOU_REFLEXIVE } from './kitsC';
import { KIT_CLUSTERS, KIT_CONTRACTIONS, KIT_DAILY_LIFE, KIT_PARTICLES } from './kitsD';
import { KIT_ARGUMENTATION, KIT_EXAM, KIT_REVIEW, KIT_REVIEW_A1 } from './kitsE';

export const KITS: Record<string, Kit> = {
  questions: KIT_QUESTIONS,
  de_het: KIT_DE_HET,
  numbers_time: KIT_NUMBERS_TIME,
  v2: KIT_V2,
  niet_geen: KIT_NIET_GEEN,
  modals: KIT_MODALS,
  separable: KIT_SEPARABLE,
  perfectum: KIT_PERFECTUM,
  imperfectum: KIT_IMPERFECTUM,
  bijzin: KIT_BIJZIN,
  adjectives: KIT_ADJECTIVES,
  er: KIT_ER,
  relative: KIT_RELATIVE,
  passive: KIT_PASSIVE,
  infinitive: KIT_INFINITIVE,
  zou_reflexive: KIT_ZOU_REFLEXIVE,
  daily_life: KIT_DAILY_LIFE,
  particles: KIT_PARTICLES,
  clusters: KIT_CLUSTERS,
  contractions: KIT_CONTRACTIONS,
  argumentation: KIT_ARGUMENTATION,
  exam: KIT_EXAM,
  review: KIT_REVIEW,
  review_a1: KIT_REVIEW_A1,
};

export type Boss = NonNullable<SpeakingBlock['boss']>;

export const BOSSES: Record<PhaseId, Boss> = {
  1: {
    persona: 'The neighbour',
    personaEn: 'The neighbour',
    setting: 'On the street by the mailbox. Your neighbour greets you.',
    mission: [
      { label: 'Introduce yourself: "Ik ben ..." or "Ik heet ..."', keywords: ['ik ben', 'ik heet', 'mijn naam'] },
      { label: 'Say what you have or where you live: "Ik heb ..." / "Ik woon ..."', keywords: ['ik heb', 'ik woon', 'er is', 'het is'] },
      { label: 'Ask a question back', keywords: ['?', 'hoe', 'wat', 'waar', 'wie', 'wanneer', 'waarom'] },
    ],
    opening: { nl: 'Hallo! Jij bent zeker de nieuwe buur? Ik ben Anne.', en: 'Hello! You must be the new neighbour? I am Anne.' },
    turns: [
      { nl: 'Leuk je te ontmoeten! Waar kom je vandaan?', en: 'Nice to meet you! Where are you from?' },
      { nl: 'Oh, interessant! En wat doe je hier in Nederland?', en: 'Oh, interesting! And what do you do here in the Netherlands?' },
      { nl: 'Wat fijn. Heb je al vrienden gemaakt in de buurt?', en: 'How nice. Have you already made friends in the neighbourhood?' },
      { nl: 'Gezellig! Je kunt altijd bij mij terecht, hoor.', en: 'Lovely! You can always come to me, you know.' },
      { nl: 'Tot snel dan! Fijne dag nog.', en: 'See you soon then! Have a nice day!' },
      { nl: 'Doe de groetjes aan je familie!', en: 'Say hello to your family!' },
    ],
  },
  2: {
    persona: 'Colleague Tom at the café',
    personaEn: 'Colleague Tom at the café',
    setting: 'After work in a café. Tom asks about your weekend.',
    mission: [
      { label: 'Talk about the past (perfectum: heb/ben ... ge-)', keywords: ['heb', 'ben', 'heeft', 'geweest', 'gedaan', 'gegaan', 'gekocht', 'gewerkt', 'gegeten'] },
      { label: 'Use an imperfectum: was, had, ging, kon, wilde', keywords: ['was', 'had', 'ging', 'kon', 'wilde', 'waren', 'hadden', 'gingen'] },
      { label: 'Use want, omdat, dat or als', keywords: ['want', 'omdat', 'dat', 'als', 'terwijl', 'hoewel'] },
    ],
    opening: { nl: 'Hé collega! Ga zitten. Hoe was je weekend?', en: 'Hey colleague! Sit down. How was your weekend?' },
    turns: [
      { nl: 'Vertel eens, wat heb je gedaan?', en: 'Tell me, what did you do?' },
      { nl: 'Klinkt goed! Ben je nog ergens naartoe gegaan?', en: 'Sounds good! Did you go anywhere?' },
      { nl: 'En hoe was het weer?', en: 'And how was the weather?' },
      { nl: 'Ik was zelf ook moe, want ik had een drukke week.', en: 'I was tired myself too, because I had a busy week.' },
      { nl: 'Wat ga je volgend weekend doen?', en: 'What are you going to do next weekend?' },
      { nl: 'Mooi. Nou, ik moet weer gaan. Tot morgen!', en: 'Nice. Well, I have to go. See you tomorrow!' },
    ],
  },
  3: {
    persona: 'Landlord Daan',
    personaEn: 'Landlord Daan',
    setting: 'Phone call about your apartment. There is a problem with the heating.',
    mission: [
      { label: 'Use the passive: wordt / worden / werd', keywords: ['wordt', 'worden', 'werd', 'werden'] },
      { label: 'Use "er" (er is, er zijn, erop, erover ...)', keywords: ['er is', 'er zijn', 'erop', 'erover', 'eraan', 'ermee', 'er nog', 'er niet'] },
      { label: 'Use a relative word: die / dat / wat / waar + preposition', keywords: ['die', 'dat', 'wat', 'waar', 'waarop', 'waarover'] },
    ],
    opening: { nl: 'Met Daan, de huisbaas. Je belde over de verwarming?', en: 'Daan here, the landlord. You called about the heating?' },
    turns: [
      { nl: 'Wat is er precies aan de hand?', en: 'What exactly is going on?' },
      { nl: 'Sinds wanneer is dat probleem er?', en: 'Since when is that problem there?' },
      { nl: 'Er wordt morgen een monteur gestuurd.', en: 'A mechanic will be sent tomorrow.' },
      { nl: 'En de huur die u betaalt, wordt niet verhoogd.', en: 'And the rent that you pay will not be increased.' },
      { nl: 'Zijn er nog andere problemen waarover u wilt praten?', en: 'Are there any other problems you want to talk about?' },
      { nl: 'Oké, dan is dat geregeld. Fijne dag verder!', en: 'Okay, then that is arranged. Have a nice day!' },
    ],
  },
  4: {
    persona: 'Debate host Fatima',
    personaEn: 'Debate host Fatima',
    setting: 'The daily debate: "Moeten we meer thuiswerken?" Give your opinion.',
    mission: [
      { label: 'Use a particle: wel, toch, eens, even, gewoon, eigenlijk', keywords: ['wel', 'toch', 'eens', 'even', 'gewoon', 'eigenlijk', 'hoor'] },
      { label: 'Use an argument: omdat, hoewel, tenzij, bovendien, daarom, want', keywords: ['omdat', 'hoewel', 'tenzij', 'bovendien', 'daarom', 'want', 'desondanks', 'daardoor'] },
      { label: 'Be polite or hypothetical with zou / zouden', keywords: ['zou', 'zouden', 'graag', 'misschien', 'kunnen'] },
    ],
    opening: { nl: 'Welkom bij het debat. Vandaag: moeten we meer thuiswerken? Wat is uw mening?', en: 'Welcome to the debate. Today: should we work from home more? What is your opinion?' },
    turns: [
      { nl: 'Kunt u dat met een voorbeeld uitleggen?', en: 'Can you explain that with an example?' },
      { nl: 'Sommigen zeggen dat thuiswerken lui maakt. Wat zegt u daarop?', en: 'Some say working from home makes people lazy. What do you say to that?' },
      { nl: 'Dat is een interessant punt. En wat zou u doen als u de baas was?', en: 'That is an interesting point. And what would you do if you were the boss?' },
      { nl: 'U noemt ook de nadelen. Welke vindt u het grootst?', en: 'You also mention the disadvantages. Which one do you think is the biggest?' },
      { nl: 'Hoe zou u uw standpunt in één zin samenvatten?', en: 'How would you summarise your position in one sentence?' },
      { nl: 'Dank u wel. Dat was een sterk betoog!', en: 'Thank you. That was a strong argument!' },
    ],
  },
};

export function bossForDay(day: number): Boss {
  if (day <= 15) return BOSSES[1];
  if (day <= 35) return BOSSES[2];
  if (day <= 65) return BOSSES[3];
  return BOSSES[4];
}
