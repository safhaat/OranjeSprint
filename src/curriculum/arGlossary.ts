// Egyptian Arabic glossary index. Used by tap-to-translate, by the SRS bank and by the reading vocab.
import { AR_A } from './arGlossaryA';
import { AR_B } from './arGlossaryB';
import { AR_C } from './arGlossaryC';
import { EXTRA_AR } from './inflections';

/** Base lemma glossary (Days 1–23 core plus every word used by the fixed texts). */
export const AR_GLOSSARY: Record<string, string> = { ...AR_A, ...AR_B, ...AR_C, ...EXTRA_AR };

const clean = (w: string) => w.toLowerCase().replace(/^[^a-zà-öø-ÿ0-9']+|[^a-zà-öø-ÿ0-9']+$/gi, '');

/** Arabic meaning for any surface form, with two cheap fallbacks (ge- participles, -e adjectives). */
export function arabicFor(word: string): string | undefined {
  const w = clean(word);
  if (!w) return undefined;
  return AR_GLOSSARY[w] ?? AR_GLOSSARY[w.replace(/^ge/, '')] ?? (w.endsWith('e') ? AR_GLOSSARY[w.slice(0, -1)] : undefined);
}
