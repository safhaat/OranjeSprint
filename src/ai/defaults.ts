// Built-in AI defaults for OranjeSprint.
// These keys are baked into the client bundle so the app works out of the box (lessons, writing feedback,
// voice chat, Whisper STT and Gemini TTS). Users can override them in Inzichten -> Geavanceerd.

/** Built-in Google AI Studio key (Gemini chat + Gemini TTS). */
export const BAKED_GEMINI_KEY = 'AQ.Ab8RN6IlQetbZo_SjjlF50xtjc_bzyPRk7RHgFG7syRw5LcDUg';

/** Built-in Groq key (Whisper STT + chat fallback). */
export const BAKED_GROQ_KEY = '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';

/** Gemini chat/lesson model (gemini-2.5-flash is retired for new accounts; 3.5-flash-lite is fast and cheap). */
export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';

/** Groq chat model (llama-3.3-70b-versatile is not offered on this key; gpt-oss-120b is). */
export const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b';

/** Gemini TTS model used for all spoken Dutch (words, sentences, dialogues). */
export const DEFAULT_TTS_MODEL = 'gemini-3.8-flash-tts';

/** Second Gemini TTS model, used only when the main model is rate-limited or unavailable. */
export const TTS_FALLBACK_MODELS = ['gemini-3.8-flash-lite-tts'];

/** Prebuilt Gemini voices: A = Kore (default narrator), B = Puck (second dialogue voice). */
export const TTS_VOICES: Record<'A' | 'B', string> = { A: 'Kore', B: 'Puck' };

/** Old defaults that no longer work; they are migrated automatically in loadSettings(). */
export const LEGACY_GEMINI_MODELS = ['gemini-2.5-flash'];
export const LEGACY_GROQ_MODELS = ['llama-3.3-70b-versatile'];
