// Daily 60-second pronunciation drill. Rotates minimal pairs by phase so sounds stay fresh
// after Day 1 instead of being practised once and forgotten.
import type { ConceptScreen } from '../types';
import { c, chk, minimalPairsForDay } from './kitTypes';

const SOUND_LABEL: Record<string, string> = {
  ui: 'ui /œy/',
  eu: 'eu /øː/',
  uu: 'uu /yː/',
  oe: 'oe /uː/',
  length: 'short vs long vowel',
  cons: 'consonant trap (sch, g/ch, v/f)',
};

const SOUND_TIP: Record<string, string> = {
  ui: 'Start from "uh" and round your lips toward "oo" in one glide. Not "ow" as in how.',
  eu: 'Round your lips and push the tongue forward, like French "peu". Not uu.',
  uu: 'Round your lips tight and keep the tongue high, like French "tu". Not oe.',
  oe: 'Like "oo" in boot, with round lips. Shorter than uu.',
  length: 'One vowel is short and clipped; two vowels are long. Length changes the word.',
  cons: 'Listen for sch /sx/, g/ch /x/ and v/f. English ears often merge these.',
};

export function pronunciationForDay(day: number, phase: number): ConceptScreen {
  const pairs = minimalPairsForDay(day, phase);
  const first = pairs[0];
  const sound = first.sound;
  return c(
    'PRONUNCIATION',
    `Sound drill: ${SOUND_LABEL[sound]}`,
    `Listen to the pair, then say both words out loud. ${SOUND_TIP[sound]}`,
    {
      type: 'minimal_pairs',
      pairs: pairs.map((p) => ({ a: p.a, b: p.b, enA: p.enA, enB: p.enB })),
    },
    {
      check: chk(
        `Welk woord hoort bij "${first.enA}"?`,
        [first.a, first.b],
        0,
        `"${first.a}" = ${first.enA}; "${first.b}" = ${first.enB}.`,
      ),
    },
  );
}
