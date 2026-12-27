import { beforeEach, describe, expect, it } from 'vitest';
import {
  forgetAllKeys,
  getGeminiKey,
  getGroqKey,
  isRememberEnabled,
  keyStatus,
  removeKey,
  saveKey,
  setRememberKeys,
  validateKeyFormat,
} from './keys';
import { SETTINGS_KEY, loadSettings } from './settings';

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
  clear() {
    this.map.clear();
  }
}

const GEM = 'AIzaTESTKEY0000000000000001';
const GROQ = 'gsk_TESTKEY00000000000000000001';

beforeEach(() => {
  (globalThis as unknown as { localStorage: Storage }).localStorage = new MemoryStorage() as unknown as Storage;
  (globalThis as unknown as { sessionStorage: Storage }).sessionStorage = new MemoryStorage() as unknown as Storage;
  (globalThis as unknown as { window: unknown }).window = globalThis;
});

describe('provider keys: empty default and persistence rules', () => {
  it('starts empty: no bundled keys', () => {
    expect(getGeminiKey()).toBe('');
    expect(getGroqKey()).toBe('');
    expect(isRememberEnabled()).toBe(false);
    const status = keyStatus('gemini');
    expect(status.configured).toBe(false);
    expect(status.tail).toBe('');
  });

  it('session-only by default: the key is not written to localStorage', () => {
    expect(saveKey('gemini', GEM)).toBeNull();
    expect(getGeminiKey()).toBe(GEM);
    expect(localStorage.getItem('oranje.key.gemini.v1')).toBeNull();
    expect(sessionStorage.getItem('oranje.key.gemini.v1')).toBe(GEM);
    expect(isRememberEnabled()).toBe(false);
  });

  it('opt-in remember writes to localStorage and migrates an existing session key', () => {
    saveKey('gemini', GEM);
    saveKey('groq', GROQ);
    setRememberKeys(true);
    expect(isRememberEnabled()).toBe(true);
    expect(localStorage.getItem('oranje.key.gemini.v1')).toBe(GEM);
    expect(localStorage.getItem('oranje.key.groq.v1')).toBe(GROQ);

    // Switching back removes the long-lived copies but keeps the session copies.
    setRememberKeys(false);
    expect(isRememberEnabled()).toBe(false);
    expect(localStorage.getItem('oranje.key.gemini.v1')).toBeNull();
    expect(getGeminiKey()).toBe(GEM);
  });

  it('removeKey clears both storages for one provider only', () => {
    saveKey('gemini', GEM, true);
    saveKey('groq', GROQ, true);
    removeKey('gemini');
    expect(getGeminiKey()).toBe('');
    expect(localStorage.getItem('oranje.key.gemini.v1')).toBeNull();
    expect(sessionStorage.getItem('oranje.key.gemini.v1')).toBeNull();
    expect(getGroqKey()).toBe(GROQ);
  });

  it('forgetAllKeys removes keys and the remember flag', () => {
    saveKey('gemini', GEM, true);
    saveKey('groq', GROQ, true);
    forgetAllKeys();
    expect(getGeminiKey()).toBe('');
    expect(getGroqKey()).toBe('');
    expect(isRememberEnabled()).toBe(false);
    expect(localStorage.getItem('oranje.keys.remember.v1')).toBeNull();
  });

  it('rejects malformed keys and accepts empty input as a clear', () => {
    expect(validateKeyFormat('gemini', GEM)).toBeNull();
    expect(validateKeyFormat('groq', GROQ)).toBeNull();
    expect(validateKeyFormat('gemini', 'your_key_here')).toMatch(/placeholder|too short|start/i);
    expect(validateKeyFormat('gemini', 'has space in it 123456')).toMatch(/spaces/);
    expect(validateKeyFormat('gemini', 'gsk_testkey000000000000000000')).toMatch(/Gemini/);
    expect(validateKeyFormat('groq', GEM)).toMatch(/Groq/);
    expect(validateKeyFormat('gemini', '')).toBeNull();
    saveKey('gemini', GEM);
    expect(saveKey('gemini', 'short')).not.toBeNull();
    expect(getGeminiKey()).toBe(GEM);
  });

  it('never exposes more than the last four characters', () => {
    saveKey('gemini', GEM, true);
    const status = keyStatus('gemini');
    expect(status.configured).toBe(true);
    expect(status.remembered).toBe(true);
    expect(status.tail).toBe(GEM.slice(-4));
    expect(JSON.stringify(status)).not.toContain(GEM);
  });
});

describe('app settings no longer hold keys', () => {
  it('strips legacy geminiKey / groqKey from stored settings', () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ geminiKey: GEM, groqKey: GROQ, theme: 'light', sound: false }));
    const s = loadSettings();
    expect('geminiKey' in s).toBe(false);
    expect('groqKey' in s).toBe(false);
    expect(s.theme).toBe('light');
    expect(s.sound).toBe(false);
    const raw = localStorage.getItem(SETTINGS_KEY) ?? '';
    expect(raw).not.toContain(GEM);
    expect(raw).not.toContain(GROQ);
  });

  it('seeds nothing into the key store from legacy settings', () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ geminiKey: GEM, groqKey: GROQ }));
    loadSettings();
    expect(getGeminiKey()).toBe('');
    expect(getGroqKey()).toBe('');
  });
});
