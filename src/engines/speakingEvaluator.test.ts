import { describe, expect, it } from 'vitest';
import { evaluateTurnText } from './speakingEvaluator';

const mission = [
  { label: 'Introduce yourself', keywords: ['ik ben', 'ik heet'] },
  { label: 'Say where you live', keywords: ['ik woon'] },
  { label: 'Ask a question', keywords: ['?'] },
];

describe('speaking evaluator: current reply only', () => {
  it('completes a mission only when the meaning is in the CURRENT reply', () => {
    const r = evaluateTurnText({ mission, missionDone: [false, false, false], text: 'Ik ben Omar.' });
    expect(r.missionDone).toEqual([true, false, false]);
    expect(r.canComplete).toBe(true);
  });

  it('does not reuse words from earlier turns', () => {
    // The learner already said "ik ben Omar" in an earlier turn; this reply is only "Ja."
    const r = evaluateTurnText({ mission, missionDone: [false, false, false], text: 'Ja.' });
    expect(r.missionDone).toEqual([false, false, false]);
    expect(r.tipEn).toMatch(/full sentence/i);
  });

  it('blocks a mission when the reply has a clear grammar error', () => {
    const m2 = [{ label: 'Say how you are', keywords: ['ik ben'] }];
    const r = evaluateTurnText({ mission: m2, missionDone: [false], text: 'Ik is moe.' });
    expect(r.grammarOk).toBe(false);
    expect(r.canComplete).toBe(false);
    expect(r.missionDone).toEqual([false]);
    expect(r.tipEn).toMatch(/Ik ben moe/);
  });

  it('does not treat a keyword inside another word as a hit', () => {
    const m2 = [{ label: 'Say you are tired', keywords: ['moe'] }];
    const r = evaluateTurnText({ mission: m2, missionDone: [false], text: 'Mijn moeder is aardig.' });
    expect(r.missionDone).toEqual([false]);
  });

  it('keeps earlier progress and can complete a question mission', () => {
    const r = evaluateTurnText({ mission, missionDone: [true, false, false], text: 'Waar woon jij?' });
    expect(r.missionDone).toEqual([true, true, true]);
  });

  it('gives a targeted next-mission hint for a clear but off-task sentence', () => {
    const r = evaluateTurnText({ mission, missionDone: [true, false, false], text: 'Het weer is mooi vandaag.' });
    expect(r.canComplete).toBe(true);
    expect(r.missionDone).toEqual([true, false, false]);
    expect(r.tipEn).toMatch(/Say where you live/);
  });
});
