import { describe, expect, it } from 'vitest';
import { AUTHORED_LESSONS } from './authoredLessons';
import { MINIMAL_PAIRS } from './kitTypes';

describe('curriculum Days 1-5', () => {
  it('has complete lessons for days 1 to 5', () => {
    for (let d = 1; d <= 5; d++) {
      const l = AUTHORED_LESSONS[d];
      expect(l, `day ${d}`).toBeTruthy();
      expect(l.day).toBe(d);
      expect(l.title.length).toBeGreaterThan(3);
      expect(l.concepts.length).toBeGreaterThanOrEqual(4);
      expect(l.reading.text.length).toBeGreaterThan(80);
      expect(l.reading.vocab.length).toBeGreaterThanOrEqual(5);
      expect(l.listening.script.length).toBeGreaterThanOrEqual(3);
      expect(l.speaking.shadowing.length).toBeGreaterThanOrEqual(4);
      expect(l.speaking.recall.length).toBeGreaterThanOrEqual(2);
      expect(l.speaking.boss).toBeTruthy();
      const words = l.writing.freeWrite.minSentences;
      expect(words).toBeGreaterThanOrEqual(2);
    }
  });

  it('does not contain invented words or German forms', () => {
    const all = JSON.stringify(AUTHORED_LESSONS);
    expect(all).not.toMatch(/\bteid\b/i);
    expect(all).not.toMatch(/\bhaben\b/i);
    expect(all).not.toMatch(/ui like "ow"/i);
  });

  it('teaches zijn/hebben correctly, including u and jullie', () => {
    const d3 = JSON.stringify(AUTHORED_LESSONS[3]);
    expect(d3).toContain('u bent');
    expect(d3).toContain('u hebt / u heeft');
    expect(d3).toContain('jullie hebben');
    expect(d3).toContain('jullie zijn');
  });

  it('Day 4 answer key contains two questions (multi-sentence evidence)', () => {
    const ans = AUTHORED_LESSONS[4].reading.gistQuestion.answer;
    const sentences = ans.split(/(?<=[.!?])\s+/).filter(Boolean);
    expect(sentences.length).toBe(2);
    expect(sentences.every((s) => s.trim().endsWith('?'))).toBe(true);
  });

  it('Day 5 covers spelling vs sound and jij/u questions', () => {
    const d5 = JSON.stringify(AUTHORED_LESSONS[5]);
    expect(d5).toContain('vindt');
    expect(d5).toContain('wacht');
    expect(d5).toContain('Werk jij');
    expect(d5).toContain('Werkt u');
  });

  it('minimal pairs are distinct real words', () => {
    expect(MINIMAL_PAIRS.length).toBeGreaterThanOrEqual(6);
    for (const p of MINIMAL_PAIRS) {
      expect(p.a).not.toBe(p.b);
      expect(p.a.length).toBeGreaterThan(1);
      expect(p.b.length).toBeGreaterThan(1);
    }
  });

  it('reading gist answers appear in the text', () => {
    for (let d = 1; d <= 5; d++) {
      const l = AUTHORED_LESSONS[d];
      const keys = l.reading.gistQuestion.answer.split(/(?<=[.!?])\s+/).filter(Boolean);
      for (const k of keys) {
        const first = k.split(' ')[0].replace(/[?!.,]/g, '');
        expect(l.reading.text, `day ${d}: ${k}`).toContain(first);
      }
    }
  });
});
