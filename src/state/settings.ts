import {
  BAKED_GEMINI_KEY,
  BAKED_GROQ_KEY,
  DEFAULT_GEMINI_MODEL,
  DEFAULT_GROQ_MODEL,
  LEGACY_GEMINI_MODELS,
  LEGACY_GROQ_MODELS,
} from '../ai/defaults';

export interface AppSettings {
  geminiKey: string;
  groqKey: string;
  geminiModel: string;
  groqModel: string;
  theme: 'light' | 'dark';
  sound: boolean;
}

export const SETTINGS_KEY = 'oranje.settings.v1';

export const DEFAULT_SETTINGS: AppSettings = {
  geminiKey: BAKED_GEMINI_KEY,
  groqKey: BAKED_GROQ_KEY,
  geminiModel: DEFAULT_GEMINI_MODEL,
  groqModel: DEFAULT_GROQ_MODEL,
  theme: 'dark',
  sound: true,
};

function pickKey(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

function pickModel(value: unknown, legacy: string[], fallback: string): string {
  const model = typeof value === 'string' ? value.trim() : '';
  return !model || legacy.includes(model) ? fallback : model;
}

export function loadSettings(): AppSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_SETTINGS };
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      ...DEFAULT_SETTINGS,
      geminiKey: pickKey(parsed.geminiKey, DEFAULT_SETTINGS.geminiKey),
      groqKey: pickKey(parsed.groqKey, DEFAULT_SETTINGS.groqKey),
      geminiModel: pickModel(parsed.geminiModel, LEGACY_GEMINI_MODELS, DEFAULT_SETTINGS.geminiModel),
      groqModel: pickModel(parsed.groqModel, LEGACY_GROQ_MODELS, DEFAULT_SETTINGS.groqModel),
      theme: parsed.theme === 'light' ? 'light' : parsed.theme === 'dark' ? 'dark' : DEFAULT_SETTINGS.theme,
      sound: parsed.sound !== false,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function persistSettings(settings: AppSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    /* storage full or blocked */
  }
}
