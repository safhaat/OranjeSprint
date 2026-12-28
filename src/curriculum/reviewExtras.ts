// Lightweight spiral-review concept screens mixed into later days.
import type { ConceptScreen } from '../types';
import { c, chk } from './kitTypes';

export const REVIEW_EXTRAS: Record<number, ConceptScreen[]> = {
  30: [
    c(
      'REVIEW: V2 + SUBCLAUSE',
      'Mixing word order',
      'In one paragraph you often mix main clauses (verb in position 2) and subordinate clauses (verb at the end). Check each sentence: time first? verb in slot 2. Omdat or als? verb last.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Ik blijf thuis, omdat ik ben ziek.', right: 'Ik blijf thuis, omdat ik ziek ben.' },
          { wrong: 'Morgen ik ga naar Utrecht.', right: 'Morgen ga ik naar Utrecht.' },
          { wrong: 'Als het regent, ik blijf thuis.', right: 'Als het regent, blijf ik thuis.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Morgen ga ik naar Utrecht.', 'Morgen ik ga naar Utrecht.'], 0) },
    ),
  ],
  60: [
    c(
      'REVIEW: ER + RELATIVE',
      'Longer sentences',
      'Combine existence, relative clauses and prepositions: Er is een park dat ik elke dag bezoek. De vriend met wie ik sport, woont er vlakbij. Check: die/dat after nouns, waar+prep for things, er for existence.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Er is een park die ik bezoek.', right: 'Er is een park dat ik bezoek.' },
          { wrong: 'De vriend waarmee ik sport, woont er vlakbij.', right: 'De vriend met wie ik sport, woont er vlakbij.' },
          { wrong: 'Er zijn veel mensen die woont hier.', right: 'Er zijn veel mensen die hier wonen.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Er is een park dat ik elke dag bezoek.', 'Er is een park die ik elke dag bezoek.'], 0) },
    ),
  ],
  90: [
    c(
      'REVIEW: ALL GRAMMAR',
      'Mixed exam practice',
      'Mix V2, perfectum, er, passive and relative clauses in one text. Check verb position 2 in main clauses, verb last in subclauses, and agreement of worden/wordt.',
      {
        type: 'contrast_card',
        rows: [
          { wrong: 'Gisteren ik heb een boek gekocht.', right: 'Gisteren heb ik een boek gekocht.' },
          { wrong: 'De woning die ik huur, word geschilderd.', right: 'De woning die ik huur, wordt geschilderd.' },
          { wrong: 'Er is veel mensen die woont hier.', right: 'Er zijn veel mensen die hier wonen.' },
        ],
      },
      { check: chk('Welke zin is goed?', ['Gisteren heb ik een boek gekocht.', 'Gisteren ik heb een boek gekocht.'], 0) },
    ),
  ],
};