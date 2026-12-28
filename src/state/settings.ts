import { DEFAULT_GEMINI_MODEL, DEFAULT_GROQ_MODEL, LEGACY_GEMINI_MODELS, LEGACY_GROQ_MODELS } from '../ai/defaults';

export interface AppSettings {
  geminiModel: string;
  groqModel: string;
  theme: 'light' | 'dark';
  sound: boolean;
  /**
   * auto: pack clip, then device voice, then Gemini when no device voice exists.
   * device: selected device voice for all speech (deviceVoice is the voice id; empty = system default).
   * A/B: Gemini voice Kore/Puck for all speech (falls back to device voice without a key).
   */
  ttsVoice: 'auto' | 'device' | 'A' | 'B';
  /** Device voice name or URI chosen by the user. Empty means the system default Dutch voice. */
  deviceVoice: string;
}

export const SETTINGS_KEY = 'oranje.settings.v1';

export const DEFAULT_SETTINGS: AppSettings = {
  geminiModel: DEFAULT_GEMINI_MODEL,
  groqModel: DEFAULT_GROQ_MODEL,
  theme: 'dark',
  sound: true,
  ttsVoice: 'device',
  deviceVoice: '',
};

function pickModel(value: unknown, legacy: string[], fallback: string): string {
  const model = typeof value === 'string' ? value.trim() : '';
  return !model || legacy.includes(model) ? fallback : model;
}

/**
 * Load app settings. Legacy records may still hold provider keys from older versions:
 * those are dropped here and never restored. Keys now live in the dedicated key store.
 */
export function loadSettings(): AppSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_SETTINGS };
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings> & { geminiKey?: unknown; groqKey?: unknown };
    if ('geminiKey' in parsed || 'groqKey' in parsed) {
      const cleaned: Record<string, unknown> = { ...parsed };
      delete cleaned.geminiKey;
      delete cleaned.groqKey;
      try {
        window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(cleaned));
      } catch {
        /* ignore */
      }
    }
    return {
      ...DEFAULT_SETTINGS,
      geminiModel: pickModel(parsed.geminiModel, LEGACY_GEMINI_MODELS, DEFAULT_SETTINGS.geminiModel),
      groqModel: pickModel(parsed.groqModel, LEGACY_GROQ_MODELS, DEFAULT_SETTINGS.groqModel),
      theme: parsed.theme === 'light' ? 'light' : parsed.theme === 'dark' ? 'dark' : DEFAULT_SETTINGS.theme,
      sound: parsed.sound !== false,
      ttsVoice:
        parsed.ttsVoice === 'A' || parsed.ttsVoice === 'B' || parsed.ttsVoice === 'auto' || parsed.ttsVoice === 'device'
          ? parsed.ttsVoice
          : DEFAULT_SETTINGS.ttsVoice,
      deviceVoice: typeof parsed.deviceVoice === 'string' ? parsed.deviceVoice : '',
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
