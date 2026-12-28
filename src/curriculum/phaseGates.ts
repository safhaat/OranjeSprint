// Phase exit gates. Each gate is a small mixed check the learner must pass before the next phase
// unlocks; it targets the four structures that actually block B1 (V2, verb-final, -e inflection, er).
import type { ConceptScreen } from '../types';
import { c, chk } from './kitTypes';

export const PHASE_GATES: Record<1 | 2 | 3 | 4, ConceptScreen[]> = {
  1: [
    c(
      'GATE 1 • WORD ORDER',
      'Verb in slot 2, subject after it',
      'Time first? The verb still takes slot 2 and the subject moves behind it: Morgen ga ik naar school. The verb never moves to slot 1 or 3.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Morgen ik ga naar school.', right: 'Morgen ga ik naar school.' },
          { wrong: 'Vandaag ik drink koffie.', right: 'Vandaag drink ik koffie.' },
          { wrong: 'Om acht uur hij werkt.', right: 'Om acht uur werkt hij.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Gisteren ik was thuis.', 'Gisteren was ik thuis.'], 1, 'Time first: verb in slot 2, subject after it.') },
    ),
    c(
      'GATE 1 • DE / HET',
      'Article and adjective together',
      'Learn each het-word as a block: het huis, het boek. After een + het-word the adjective takes no -e (een groot huis); everywhere else it does (het grote huis, een grote tafel).',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'een grote huis', right: 'een groot huis' },
          { wrong: 'het groot huis', right: 'het grote huis' },
          { wrong: 'de boek', right: 'het boek' },
        ],
      },
      { check: chk('Welke is goed?', ['een groot huis', 'een grote huis'], 0, 'een + het-word: no -e on the adjective.') },
    ),
  ],
  2: [
    c(
      'GATE 2 • PAST TENSE',
      'Perfectum or imperfectum',
      'Perfectum for a finished event in a story (Ik heb gisteren gewerkt). Imperfectum for background, habits and the verbs was, had, ging, kon. Both in one story is normal.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik heb gisteren thuis was.', right: 'Ik was gisteren thuis.' },
          { wrong: 'Ik ben gisteren gewerkt.', right: 'Ik heb gisteren gewerkt.' },
          { wrong: 'Wij hebben naar Utrecht gegaan.', right: 'Wij zijn naar Utrecht gegaan.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Ik ben gisteren naar huis gegaan.', 'Ik heb gisteren naar huis gegaan.'], 0, 'Movement verbs take zijn.') },
    ),
    c(
      'GATE 2 • BIJZIN',
      'Verb at the end after omdat',
      'After omdat, dat, als, terwijl and hoewel the finite verb goes to the end. Want keeps normal order. A separable verb stays together in the bijzin: omdat ik je opbel.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'omdat ik ben ziek', right: 'omdat ik ziek ben' },
          { wrong: 'omdat ik bel je op', right: 'omdat ik je opbel' },
          { wrong: 'want ik ziek ben', right: 'want ik ben ziek' },
        ],
      },
      { check: chk('Welke is goed?', ['Ik blijf thuis omdat ik ziek ben.', 'Ik blijf thuis omdat ik ben ziek.'], 0, 'omdat sends the verb to the end.') },
    ),
  ],
  3: [
    c(
      'GATE 3 • ER',
      'Four uses of er',
      'er exists (er is), er of place (er staat), er of quantity (ik heb er twee) and er + preposition (erover, eraan). One word, four jobs; context tells you which.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik heb twee er.', right: 'Ik heb er twee.' },
          { wrong: 'Ik denk er op.', right: 'Ik denk eraan / Ik denk erover.' },
          { wrong: 'Er is drie stoelen.', right: 'Er zijn drie stoelen.' },
        ],
      },
      { check: chk('Welke is goed?', ['Ik heb er drie.', 'Ik heb drie er.'], 0, 'er + number, in that order.') },
    ),
    c(
      'GATE 3 • PASSIVE',
      'Process or result',
      'worden = the process happening (Het huis wordt gebouwd). zijn = the finished result (Het huis is gebouwd). With a modal: Het moet gedaan worden.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Het huis is gebouwd door de aannemer, nu nog.', right: 'Het huis wordt nu gebouwd door de aannemer.' },
          { wrong: 'Het moet gedaan zijn worden.', right: 'Het moet gedaan worden.' },
          { wrong: 'De deur wordt open.', right: 'De deur is open.' },
        ],
      },
      { check: chk('Welke is goed?', ['De brief is gisteren verstuurd.', 'De brief wordt gisteren verstuurd.'], 0, 'Finished result: zijn + participle.') },
    ),
  ],
  4: [
    c(
      'GATE 4 • CLUSTERS',
      'Verb order at the end',
      'In a cluster the participle comes before the infinitive: Ik had het moeten zeggen. With laten: Ik heb mijn fiets laten maken. The finite verb stays in slot 2.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik had moeten het zeggen.', right: 'Ik had het moeten zeggen.' },
          { wrong: 'Ik heb mijn fiets gemaakt laten.', right: 'Ik heb mijn fiets laten maken.' },
          { wrong: 'Ik zou dat moeten gedaan hebben.', right: 'Ik zou dat hebben moeten doen.' },
        ],
      },
      { check: chk('Welke is goed?', ['Ik had het moeten zeggen.', 'Ik had moeten het zeggen.'], 0, 'Participle before infinitive, object before the cluster.') },
    ),
    c(
      'GATE 4 • REGISTER',
      'u, je and the particles',
      'u with strangers, officials and older people; je with friends, family and colleagues. Particles (toch, wel, even, eens, maar, hoor) change tone, not facts.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Zou jij mij kunnen helpen, meneer?', right: 'Zou u mij kunnen helpen, meneer?' },
          { wrong: 'Kom je toch even langs? (bevel)', right: 'Kom je even langs? (vriendelijk)' },
          { wrong: 'Dat is waar wel.', right: 'Dat is wel waar.' },
        ],
      },
      { check: chk('Wat past bij een ambtenaar?', ['Zou u mij kunnen helpen?', 'Zou je mij kunnen helpen?'], 0, 'Official setting: use u.') },
    ),
  ],
};
