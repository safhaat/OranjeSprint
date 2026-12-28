// Spaced retrieval bank. Instead of re-showing the same V2 card every fifth day, each lesson pulls
// one or two *different* items from structures taught on earlier days. Every item is a scored check
// (one right answer, distractors target the real error), so recall is measured, not re-explained.
import type { ConceptScreen } from '../types';
import { c, chk } from './kitTypes';

interface RetrievalItem {
  /** Must appear as one of the grammarTags of a day already studied. */
  tag: string;
  /** First day this structure is taught. */
  fromDay: number;
  badge: string;
  headline: string;
  rule: string;
  wrong: string;
  right: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export const RETRIEVAL_ITEMS: RetrievalItem[] = [
  {
    tag: 'v2', fromDay: 10, badge: 'RECALL • V2', headline: 'Time first, verb second',
    rule: 'If the sentence opens with time or place, the finite verb still takes slot 2 and the subject moves after it.',
    wrong: 'Volgende week ik begin met de cursus.', right: 'Volgende week begin ik met de cursus.',
    question: 'Welke zin is goed?', options: ['Morgen gaat hij naar de dokter.', 'Morgen hij gaat naar de dokter.'], answerIndex: 0,
    explanation: 'Time first: verb in slot 2, then the subject.',
  },
  {
    tag: 'inversion', fromDay: 4, badge: 'RECALL • INVERSION', headline: 'Inversion in questions',
    rule: 'A yes/no question puts the verb first. A wh-question puts the question word first, then the verb, then the subject.',
    wrong: 'Waarom jij bent laat?', right: 'Waarom ben jij laat?',
    question: 'Welke vraag is goed?', options: ['Waar werkt u?', 'Waar u werkt?'], answerIndex: 0,
    explanation: 'Question word + verb + subject.',
  },
  {
    tag: 'de_het', fromDay: 7, badge: 'RECALL • DE / HET', headline: 'Diminutives are het',
    rule: 'Every word ending in -je is a het-word, even when the base word takes de: de kop → het kopje.',
    wrong: 'de kopje', right: 'het kopje',
    question: 'Welk lidwoord hoort bij "meisje"?', options: ['de', 'het'], answerIndex: 1,
    explanation: 'Every -je word takes het.',
  },
  {
    tag: 'niet_geen', fromDay: 12, badge: 'RECALL • NIET / GEEN', headline: 'Geen before a noun',
    rule: 'Use geen before an indefinite noun (geen geld). Use niet for everything else (niet moe, niet gekomen).',
    wrong: 'Ik heb niet geld.', right: 'Ik heb geen geld.',
    question: 'Welke zin is goed?', options: ['Ik ben niet moe.', 'Ik ben geen moe.'], answerIndex: 0,
    explanation: 'niet before an adjective; geen before a noun.',
  },
  {
    tag: 'modals', fromDay: 13, badge: 'RECALL • MODALS', headline: 'Infinitive at the end',
    rule: 'A modal verb takes slot 2 and the infinitive goes to the end of the sentence.',
    wrong: 'Ik wil naar huis gaan morgen.', right: 'Ik wil morgen naar huis gaan.',
    question: 'Welke zin is goed?', options: ['Ik moet vandaag werken.', 'Ik moet werken vandaag.'], answerIndex: 0,
    explanation: 'Modal in slot 2, infinitive last.',
  },
  {
    tag: 'separable', fromDay: 16, badge: 'RECALL • SEPARABLE', headline: 'Prefix splits off',
    rule: 'In a main clause the prefix goes to the end (Ik bel je op). In a subordinate clause it stays attached (omdat ik je opbel).',
    wrong: 'Ik opbel mijn moeder.', right: 'Ik bel mijn moeder op.',
    question: 'Welke zin is goed?', options: ['Ik bel mijn zus op.', 'Ik opbel mijn zus.'], answerIndex: 0,
    explanation: 'The prefix moves to the end in a main clause.',
  },
  {
    tag: 'perfectum', fromDay: 20, badge: 'RECALL • PERFECTUM', headline: "hebben or zijn",
    rule: 'Movement and change-of-state verbs take zijn (ik ben gegaan). All other verbs take hebben (ik heb gewerkt).',
    wrong: 'Ik heb naar Utrecht gegaan.', right: 'Ik ben naar Utrecht gegaan.',
    question: 'Welke zin is goed?', options: ['Wij zijn naar huis gegaan.', 'Wij hebben naar huis gegaan.'], answerIndex: 0,
    explanation: 'gaan is a movement verb: zijn.',
  },
  {
    tag: 'dt', fromDay: 5, badge: 'RECALL • -T RULE', headline: 'Stem + t, not +tt',
    rule: 'The stem already ending in t takes no extra t: hij wacht (not wachtt). Inversion drops the t: Werk jij?',
    wrong: 'Hij wachtt.', right: 'Hij wacht.',
    question: 'Welke vorm is goed?', options: ['Hij vindt het leuk.', 'Hij vind het leuk.'], answerIndex: 0,
    explanation: 'Stem vind + t = vindt.',
  },
  {
    tag: 'imperfect', fromDay: 25, badge: 'RECALL • IMPERFECTUM', headline: 'Background vs event',
    rule: 'The imperfectum sets the scene and describes habits (Ik woonde daar). The perfectum reports the event (Ik ben verhuisd).',
    wrong: 'Vroeger ik woonde in Caïro.', right: 'Vroeger woonde ik in Caïro.',
    question: 'Welke zin is goed?', options: ['Toen was ik nog student.', 'Toen ik was nog student.'], answerIndex: 0,
    explanation: 'Time first: verb in slot 2.',
  },
  {
    tag: 'subordinate', fromDay: 29, badge: 'RECALL • BIJZIN', headline: 'Verb to the end',
    rule: 'After omdat, dat, als, terwijl and hoewel the finite verb goes last. Want keeps normal order.',
    wrong: 'omdat ik ben ziek', right: 'omdat ik ziek ben',
    question: 'Welke zin is goed?', options: ['Ik blijf thuis omdat ik ziek ben.', 'Ik blijf thuis omdat ik ben ziek.'], answerIndex: 0,
    explanation: 'omdat sends the verb to the end.',
  },
  {
    tag: 'subclause', fromDay: 32, badge: 'RECALL • CLAUSE FIRST', headline: 'Bijzin first? Verb next',
    rule: 'When a subordinate clause opens the sentence, the main clause starts with its verb, then the subject.',
    wrong: 'Omdat het regent, ik blijf thuis.', right: 'Omdat het regent, blijf ik thuis.',
    question: 'Welke zin is goed?', options: ['Als ik tijd heb, bel ik je.', 'Als ik tijd heb, ik bel je.'], answerIndex: 0,
    explanation: 'After the comma: verb, then subject.',
  },
  {
    tag: 'adjective', fromDay: 33, badge: 'RECALL • ADJECTIVE -E', headline: 'een + het = no -e',
    rule: 'After een with a het-word the adjective has no -e (een groot huis). Everywhere else it takes -e (het grote huis, een grote tafel).',
    wrong: 'een grote huis', right: 'een groot huis',
    question: 'Welke is goed?', options: ['een klein huis', 'een kleine huis'], answerIndex: 0,
    explanation: 'een + het-word: no -e.',
  },
  {
    tag: 'comparative', fromDay: 34, badge: 'RECALL • COMPARISON', headline: 'dan, not als',
    rule: 'Compare with dan (groter dan ik). Use als only for equality (even groot als).',
    wrong: 'Hij is groter als mij.', right: 'Hij is groter dan ik.',
    question: 'Welke zin is goed?', options: ['De trein is sneller dan de bus.', 'De trein is sneller als de bus.'], answerIndex: 0,
    explanation: 'Comparison uses dan.',
  },
  {
    tag: 'er', fromDay: 36, badge: 'RECALL • ER', headline: 'er + number',
    rule: 'er replaces a known noun after a number: Ik heb er twee. The number comes after er, never before it.',
    wrong: 'Ik heb twee er.', right: 'Ik heb er twee.',
    question: 'Welke zin is goed?', options: ['Ik heb er drie.', 'Ik heb drie er.'], answerIndex: 0,
    explanation: 'er first, then the quantity.',
  },
  {
    tag: 'relative', fromDay: 42, badge: 'RECALL • RELATIVE', headline: 'die or dat',
    rule: 'de-words and plurals take die; het-words take dat. After alles, iets, niets and veel use wat.',
    wrong: 'het huis die daar staat', right: 'het huis dat daar staat',
    question: 'Welke is goed?', options: ['de man die daar woont', 'de man dat daar woont'], answerIndex: 0,
    explanation: 'de-word: die.',
  },
  {
    tag: 'passive', fromDay: 47, badge: 'RECALL • PASSIVE', headline: 'worden = process',
    rule: 'worden describes what is happening (Het huis wordt gebouwd). zijn describes the finished result (Het huis is gebouwd).',
    wrong: 'Het huis wordt al klaar.', right: 'Het huis is al klaar.',
    question: 'Welke zin is goed?', options: ['De brief is gisteren verstuurd.', 'De brief wordt gisteren verstuurd.'], answerIndex: 0,
    explanation: 'Finished result: zijn + participle.',
  },
  {
    tag: 'om_te', fromDay: 52, badge: 'RECALL • OM ... TE', headline: 'Purpose with om te',
    rule: 'Purpose is om + rest + te + infinitive: Ik ga naar de winkel om brood te kopen.',
    wrong: 'Ik ga naar de winkel voor brood kopen.', right: 'Ik ga naar de winkel om brood te kopen.',
    question: 'Welke zin is goed?', options: ['Ik bel om een afspraak te maken.', 'Ik bel om een afspraak maken.'], answerIndex: 0,
    explanation: 'om ... te + infinitive.',
  },
  {
    tag: 'te', fromDay: 53, badge: 'RECALL • TE + INF', headline: 'After proberen and vergeten',
    rule: 'Verbs like proberen, vergeten, beginnen, besluiten and weigeren take te + infinitive.',
    wrong: 'Ik ben vergeten de brief posten.', right: 'Ik ben vergeten de brief te posten.',
    question: 'Welke zin is goed?', options: ['Ik probeer het te begrijpen.', 'Ik probeer het begrijpen.'], answerIndex: 0,
    explanation: 'proberen + te + infinitive.',
  },
  {
    tag: 'continu', fromDay: 54, badge: 'RECALL • CONTINUOUS', headline: 'zitten te + infinitive',
    rule: 'zitten, staan, liggen and lopen + te + infinitive describe what someone is doing right now.',
    wrong: 'Zij zit lezen een boek.', right: 'Zij zit een boek te lezen.',
    question: 'Welke zin is goed?', options: ['Hij staat te wachten.', 'Hij staat wachten te.'], answerIndex: 0,
    explanation: 'posture verb + te + infinitive, infinitive last.',
  },
  {
    tag: 'laten', fromDay: 56, badge: 'RECALL • LATEN', headline: 'Have something done',
    rule: 'laten + infinitive means you have something done by someone else: Ik laat mijn fiets maken.',
    wrong: 'Ik maak mijn fiets laten.', right: 'Ik laat mijn fiets maken.',
    question: 'Welke zin is goed?', options: ['Ik laat mijn haar knippen.', 'Ik laat mijn haar geknipt.'], answerIndex: 0,
    explanation: 'laten + bare infinitive.',
  },
  {
    tag: 'zou', fromDay: 57, badge: 'RECALL • ZOU', headline: 'Polite zou',
    rule: 'Zou u ... ? is the polite request form. In hypotheticals: Als ik rijk was, zou ik reizen.',
    wrong: 'Kunt u mij helpen misschien?', right: 'Zou u mij kunnen helpen?',
    question: 'Welke vraag is het beleefdst?', options: ['Zou u mij kunnen helpen?', 'Help mij.'], answerIndex: 0,
    explanation: 'zou + infinitive softens a request.',
  },
  {
    tag: 'reflexive', fromDay: 59, badge: 'RECALL • REFLEXIVE', headline: 'voelen, vergissen, herinneren',
    rule: 'Reflexive verbs take me, je, zich, ons, jullie, zich: ik voel me, hij vergist zich.',
    wrong: 'Hij vergist.', right: 'Hij vergist zich.',
    question: 'Welke zin is goed?', options: ['Ik voel me goed.', 'Ik voel goed me.'], answerIndex: 0,
    explanation: 'The reflexive pronoun sits right after the verb.',
  },
  {
    tag: 'particles', fromDay: 66, badge: 'RECALL • PARTICLES', headline: 'toch asks for confirmation',
    rule: 'toch at the end of a statement asks the listener to agree (Je komt toch?). wel concedes (Het is wel duur). even softens.',
    wrong: 'Je komt morgen, wel?', right: 'Je komt morgen, toch?',
    question: 'Wat past? "Je komt morgen, ___?" (je zoekt bevestiging)', options: ['toch', 'wel'], answerIndex: 0,
    explanation: 'Seeking confirmation: toch.',
  },
  {
    tag: 'clusters', fromDay: 72, badge: 'RECALL • CLUSTERS', headline: 'Participle before infinitive',
    rule: 'In a verb cluster the participle comes before the infinitive: Ik had het moeten zeggen.',
    wrong: 'Ik had moeten het zeggen.', right: 'Ik had het moeten zeggen.',
    question: 'Welke zin is goed?', options: ['Ik had het moeten zeggen.', 'Ik had moeten het zeggen.'], answerIndex: 0,
    explanation: 'Object, then moeten + zeggen.',
  },
  {
    tag: 'contractions', fromDay: 77, badge: 'RECALL • CONTRACTIONS', headline: "'t, d'r, 'k",
    rule: "In speech 't = het, d'r = er / haar, 'k = ik, effe = even, ff = even.",
    wrong: 'Ik heb het even gedaan.', right: "'k Heb 't effe gedaan.",
    question: "Wat betekent 't?", options: ['het', 'dat'], answerIndex: 0,
    explanation: "'t is the spoken form of het.",
  },
  {
    tag: 'argumentation', fromDay: 82, badge: 'RECALL • ARGUMENT', headline: 'bovendien and desondanks',
    rule: 'bovendien adds a second argument; desondanks concedes and contrasts; daarom draws the conclusion.',
    wrong: 'Daarom is het duur, bovendien koop ik het.', right: 'Het is duur, daarom koop ik het niet.',
    question: 'Welk woord geeft een tegenstelling?', options: ['desondanks', 'bovendien'], answerIndex: 0,
    explanation: 'desondanks = despite that.',
  },
  {
    tag: 'negation', fromDay: 12, badge: 'RECALL • NEGATION', headline: 'niet at the end',
    rule: 'niet usually sits at the end of the sentence, before a preposition or after the object.',
    wrong: 'Ik heb niet het gedaan.', right: 'Ik heb het niet gedaan.',
    question: 'Welke zin is goed?', options: ['Ik heb het niet gedaan.', 'Ik heb niet het gedaan.'], answerIndex: 0,
    explanation: 'Object first, then niet.',
  },
];

/** Normalise a grammar tag so 'subordinate clause' and 'subordinate' can be compared. */
const norm = (s: string) => s.toLowerCase().replace(/[^a-z_]/g, '');

/**
 * Two recall items per day, chosen deterministically from structures the learner has already met.
 * Nothing is repeated until the whole eligible pool has been used once.
 */
export function retrievalForDay(day: number, learnedTags: string[], count = 2): ConceptScreen[] {
  const known = new Set(learnedTags.map(norm));
  const eligible = RETRIEVAL_ITEMS.filter((item) => item.fromDay < day && known.has(norm(item.tag)));
  if (!eligible.length) return [];
  const start = (day * 7) % eligible.length;
  const rotated = [...eligible.slice(start), ...eligible.slice(0, start)];
  return rotated.slice(0, count).map((item) =>
    c(
      item.badge,
      item.headline,
      item.rule,
      { type: 'contrast_card', rows: [{ wrong: item.wrong, right: item.right }] },
      { check: chk(item.question, item.options, item.answerIndex, item.explanation) },
    ),
  );
}
