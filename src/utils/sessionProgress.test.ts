import { beforeEach, describe, expect, it } from 'vitest';
import { clearSessionProgress, clearSessionStage, hasSessionProgress, loadSessionStage, saveSessionStage } from './sessionProgress';

class MemoryStorage {
  private map = new Map<string, string>();
  getItem(k: string) {
    return this.map.has(k) ? (this.map.get(k) as string) : null;
  }
  setItem(k: string, v: string) {
    this.map.set(k, String(v));
  }
  removeItem(k: string) {
    this.map.delete(k);
  }
}

beforeEach(() => {
  (globalThis as unknown as { localStorage: Storage }).localStorage = new MemoryStorage() as unknown as Storage;
});

describe('session progress', () => {
  it('returns 0 when nothing is saved', () => {
    expect(loadSessionStage('full', 2, 8)).toBe(0);
    expect(hasSessionProgress('full', 2)).toBe(false);
  });

  it('saves and restores the stage', () => {
    saveSessionStage('full', 2, 3);
    expect(loadSessionStage('full', 2, 8)).toBe(3);
    expect(hasSessionProgress('full', 2)).toBe(true);
    expect(loadSessionStage('rescue', 2, 8)).toBe(0);
  });

  it('ignores out-of-range or corrupt saved stages', () => {
    saveSessionStage('full', 4, 99);
    expect(loadSessionStage('full', 4, 8)).toBe(0);
    localStorage.setItem('oranje.session.v1.full.4', '{not json');
    expect(loadSessionStage('full', 4, 8)).toBe(0);
    saveSessionStage('full', 4, -1);
    expect(loadSessionStage('full', 4, 8)).toBe(0);
  });

  it('clears both full and rescue progress for a day', () => {
    saveSessionStage('full', 1, 2);
    saveSessionStage('rescue', 1, 4);
    clearSessionProgress(1);
    expect(hasSessionProgress('full', 1)).toBe(false);
    expect(hasSessionProgress('rescue', 1)).toBe(false);
  });

  it('clears only the finished mode (a rescue finish keeps full progress)', () => {
    saveSessionStage('full', 3, 5);
    saveSessionStage('rescue', 3, 2);
    clearSessionStage('rescue', 3);
    expect(hasSessionProgress('rescue', 3)).toBe(false);
    expect(loadSessionStage('full', 3, 8)).toBe(5);
  });
});
