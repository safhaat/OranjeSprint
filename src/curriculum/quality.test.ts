import { describe, it, expect } from 'vitest';
import { buildOfflineLesson } from './fallbackLessons';
import { getDay } from './curriculum90';
import { LEMMAS } from './seedLemmas';
import { MINIMAL_PAIRS, SYNTAX_SURGERY_POOL } from './kitTypes';

describe('curriculum quality guards', () => {
  it('keeps reading and listening texts long enough', () => {
    for (let d = 1; d <= 90; d++) {
      const l = buildOfflineLesson(getDay(d));
      const rw = l.reading.text.split(/\s+/).length;
      const lw = l.listening.script.reduce((a, s) => a + s.text.split(/\s+/).length, 0);
      expect(rw, `day ${d} reading words`).toBeGreaterThanOrEqual(25);
      expect(lw, `day ${d} listening words`).toBeGreaterThanOrEqual(18);
      if (d >= 87) {
        expect(rw, `exam day ${d} reading words`).toBeGreaterThanOrEqual(90);
        expect(lw, `exam day ${d} listening words`).toBeGreaterThanOrEqual(45);
      }
    }
  });
  it('spreads new words so no early day is overloaded', () => {
    for (let d = 1; d <= 15; d++) {
      const n = LEMMAS.filter((l) => l.day === d).length;
      expect(n, `day ${d} lemmas`).toBeLessThanOrEqual(20);
    }
  });
  it('includes pronunciation practice on most days', () => {
    let count = 0;
    for (let d = 1; d <= 90; d++) {
      const l = buildOfflineLesson(getDay(d));
      if (l.concepts.some((c) => c.badge === 'PRONUNCIATION')) count++;
    }
    expect(count).toBeGreaterThanOrEqual(25);
  });
  it('keeps practice banks large enough to vary', () => {
    expect(MINIMAL_PAIRS.length).toBeGreaterThanOrEqual(40);
    expect(SYNTAX_SURGERY_POOL.length).toBeGreaterThanOrEqual(16);
  });
});
