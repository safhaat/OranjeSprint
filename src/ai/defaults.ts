// Non-secret AI defaults for OranjeSprint.
// No provider API keys are stored or bundled here. Users add their own keys in Settings.

/** Gemini chat/lesson model (gemini-2.5-flash is retired for new accounts; 3.5-flash-lite is fast and cheap). */
export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';

/** Groq chat model (llama-3.3-70b-versatile is not offered on every account; gpt-oss-120b is). */
export const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b';

/** Gemini TTS model used for optional high-quality Dutch speech (cached after the first play). */
export const DEFAULT_TTS_MODEL = 'gemini-3.8-flash-tts';

/** Second Gemini TTS model, used only when the main model is unavailable (not when quota is exhausted). */
export const TTS_FALLBACK_MODELS = ['gemini-3.8-flash-lite-tts'];

/** Prebuilt Gemini voices: A = Kore (default narrator), B = Puck (second dialogue voice). */
export const TTS_VOICES: Record<'A' | 'B', string> = { A: 'Kore', B: 'Puck' };

/** Old defaults that no longer work; they are migrated automatically in loadSettings(). */
export const LEGACY_GEMINI_MODELS = ['gemini-2.5-flash'];
export const LEGACY_GROQ_MODELS = ['llama-3.3-70b-versatile'];
