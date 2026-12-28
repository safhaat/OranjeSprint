// Lemma bank index for Days 24–90. Days 1–23 live in seedLemmas.ts (authored core).
import type { BankRow } from './lemmaBanksA';
import { BANK_A } from './lemmaBanksA';
import { BANK_B } from './lemmaBanksB';
import { BANK_C } from './lemmaBanksC';
import { BANK_D } from './lemmaBanksD';

export type { BankRow };
export const BANK_LEMMAS: BankRow[] = [...BANK_A, ...BANK_B, ...BANK_C, ...BANK_D];
