import { describe, expect, it } from 'vitest';
import { offlineWritingGrade, sameWordBag } from './offline';

describe('offline writing grader', () => {
  it('fixes V2 word order and labels the category', () => {
    const g = offlineWritingGrade('', 'Vandaag ik drink koffie.');
    expect(g.corrected).toBe('Vandaag drink ik koffie.');
    expect(g.errorTags).toContain('v2_order');
    expect(g.feedback).toMatch(/verb in position 2/i);
  });

  it('fixes zijn/hebben forms', () => {
    expect(offlineWritingGrade('', 'Ik is blij.').corrected).toBe('Ik ben blij.');
    expect(offlineWritingGrade('', 'Hij heb een hond.').corrected).toBe('Hij heeft een hond.');
    expect(offlineWritingGrade('', 'Wij bent thuis.').corrected).toBe('Wij zijn thuis.');
  });

  it('fixes de/het and explains it', () => {
    const g = offlineWritingGrade('', 'De huis is groot.');
    expect(g.corrected).toBe('Het huis is groot.');
    expect(g.errorTags).toContain('de_het');
    expect(g.feedback).toMatch(/de or het/i);
  });

  it('does not change a correct alternative wording', () => {
    for (const ok of ['In Rotterdam wonen wij.', 'Wij wonen in Rotterdam.', 'Werk jij vandaag?', 'Ik ben moe, maar ik ben blij.']) {
      const g = offlineWritingGrade('', ok);
      expect(g.corrected).toBe(ok);
      expect(g.errorTags).toEqual([]);
    }
  });

  it('accepts the same words in another valid order', () => {
    expect(sameWordBag('In Rotterdam wonen wij.', 'Wij wonen in Rotterdam.')).toBe(true);
    expect(sameWordBag('Werk je vandaag?', 'Werk jij vandaag?')).toBe(false);
  });

  it('accepts both perfectum forms of fietsen with a destination', () => {
    expect(offlineWritingGrade('', 'Ik ben naar school gefietst.').errorTags).toEqual([]);
    expect(offlineWritingGrade('', 'Ik heb naar school gefietst.').errorTags).toEqual([]);
    expect(offlineWritingGrade('', 'Ik heb naar Utrecht gegaan.').corrected).toBe('Ik ben naar Utrecht gegaan.');
  });
});
