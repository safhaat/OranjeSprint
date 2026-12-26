// Audio & speech pipeline: Gemini TTS (gemini-3.8-flash-tts, always first) -> imported edge-tts blobs -> Web Speech nl-NL.
// Also: MediaRecorder + Groq Whisper / SpeechRecognition for speech-to-text.
import { db } from '../db/dexie';
import type { AudioRow, SttMode } from '../types';
import { loadSettings } from '../state/settings';
import { DEFAULT_TTS_MODEL, TTS_FALLBACK_MODELS, TTS_VOICES } from './defaults';

export interface SpeakOptions {
  rate?: number;
  audioKey?: string;
  /** 'A' = Kore (default narrator), 'B' = Puck (second voice in dialogues). */
  voice?: 'A' | 'B';
  onWord?: (index: number) => void;
  onEnd?: () => void;
  onStart?: () => void;
}

let currentAudio: HTMLAudioElement | null = null;
let currentUrl: string | null = null;
let currentUtter: SpeechSynthesisUtterance | null = null;
let speakToken = 0;
/** One Gemini TTS request at a time, so fast playback does not hit rate limits. */
let ttsQueue: Promise<unknown> = Promise.resolve();

export function cancelSpeech(): void {
  speakToken++;
  try {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.onended = null;
      currentAudio.ontimeupdate = null;
      currentAudio = null;
    }
    if (currentUrl) {
      URL.revokeObjectURL(currentUrl);
      currentUrl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    currentUtter = null;
  } catch {
    /* ignore */
  }
}

function wordRanges(text: string): { word: string; start: number; end: number }[] {
  const out: { word: string; start: number; end: number }[] = [];
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) out.push({ word: m[0], start: m.index, end: m.index + m[0].length });
  return out;
}

function pickDutchVoice(): SpeechSynthesisVoice | null {
  if (!('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang.toLowerCase() === 'nl-nl') ??
    voices.find((v) => v.lang.toLowerCase().startsWith('nl')) ??
    null
  );
}

/** Warm up voice list (Chrome loads voices async). */
export function warmUpSpeech(): void {
  try {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
  } catch {
    /* ignore */
  }
}

export async function getCachedAudio(key?: string): Promise<AudioRow | null> {
  if (!key) return null;
  try {
    return (await db.audioBlobs.get(key)) ?? null;
  } catch {
    return null;
  }
}

interface GeminiInlineData {
  mimeType?: string;
  data?: string;
}

interface GeminiTtsResponse {
  candidates?: { content?: { parts?: { inlineData?: GeminiInlineData }[] } }[];
  error?: { message?: string };
}

function base64ToBlob(b64: string, mime: string): Blob {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

/** Gemini TTS (gemini-3.8-flash-tts): returns a WAV blob with Dutch speech. */
async function fetchGeminiTts(text: string, voiceName: string, apiKey: string, model: string, timeoutMs = 45000): Promise<Blob> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        contents: [{ parts: [{ text }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: { languageCode: 'nl-NL', voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
        },
      }),
    });
    if (!res.ok) throw new Error(`Gemini TTS ${res.status}`);
    const data = (await res.json()) as GeminiTtsResponse;
    const inline = (data.candidates?.[0]?.content?.parts ?? [])
      .map((p) => p.inlineData)
      .find((x): x is GeminiInlineData => Boolean(x?.data));
    if (!inline?.data) throw new Error(data.error?.message ?? 'No audio received.');
    return base64ToBlob(inline.data, inline.mimeType || 'audio/wav');
  } finally {
    clearTimeout(timer);
  }
}

/** Play a stored audio blob (edge pack clip with word timings, or Gemini TTS wav). True when playback started. */
async function playAudioBlob(audio: AudioRow, clean: string, rate: number, opts: SpeakOptions, token: number): Promise<boolean> {
  let url: string | null = null;
  try {
    const objUrl = URL.createObjectURL(audio.blob);
    url = objUrl;
    currentUrl = objUrl;
    const el = new Audio(objUrl);
    currentAudio = el;
    el.playbackRate = Math.min(2, Math.max(0.5, rate));
    const words = audio.words && audio.words.length ? audio.words : null;
    el.ontimeupdate = () => {
      const t = el.currentTime;
      if (words) {
        let idx = -1;
        for (let i = 0; i < words.length; i++) {
          if (t >= words[i].start) idx = i;
          else break;
        }
        if (idx >= 0) opts.onWord?.(idx);
      } else if (Number.isFinite(el.duration) && el.duration > 0) {
        const frac = t / el.duration;
        const total = clean.split(/\s+/).length;
        opts.onWord?.(Math.min(total - 1, Math.floor(frac * total)));
      }
    };
    opts.onStart?.();
    el.onended = () => {
      if (currentUrl === objUrl) {
        URL.revokeObjectURL(objUrl);
        currentUrl = null;
      }
      currentAudio = null;
      if (token === speakToken) opts.onEnd?.();
    };
    el.onerror = () => {
      if (token === speakToken) opts.onEnd?.();
    };
    await el.play();
    return true;
  } catch {
    // Clean up when autoplay is blocked, so the next call starts fresh.
    if (url && currentUrl === url) {
      URL.revokeObjectURL(url);
      currentUrl = null;
    }
    currentAudio = null;
    return false;
  }
}

const TTS_MODELS = [DEFAULT_TTS_MODEL, ...TTS_FALLBACK_MODELS];

function queuedGeminiTts(text: string, voiceName: string, apiKey: string, model: string): Promise<Blob> {
  const run = ttsQueue.then(() => fetchGeminiTts(text, voiceName, apiKey, model));
  ttsQueue = run.catch(() => undefined);
  return run;
}

/** Return a cached or fresh Gemini TTS clip. Tries the main model, then fallback Gemini TTS models, and retries once. */
async function getGeminiAudio(text: string, voiceName: string, apiKey: string): Promise<AudioRow> {
  for (const model of TTS_MODELS) {
    const cached = await db.audioBlobs.get(`tts:${model}:${voiceName}:${text}`).catch(() => undefined);
    if (cached) return cached;
  }
  let lastError: unknown = new Error('Gemini TTS failed');
  for (let round = 0; round < 2; round++) {
    for (const model of TTS_MODELS) {
      try {
        const blob = await queuedGeminiTts(text, voiceName, apiKey, model);
        const row: AudioRow = {
          key: `tts:${model}:${voiceName}:${text}`,
          text,
          blob,
          mime: blob.type || 'audio/wav',
          voice: voiceName,
          createdAt: Date.now(),
        };
        await db.audioBlobs.put(row).catch(() => undefined);
        return row;
      } catch (e) {
        lastError = e;
      }
    }
    if (round === 0) await new Promise((r) => setTimeout(r, 2500));
  }
  throw lastError;
}

/**
 * Speak Dutch text. Order: Gemini TTS with the user's key (cached in IndexedDB) -> imported edge-tts clip -> window.speechSynthesis (nl-NL).
 */
export async function speakDutch(text: string, opts: SpeakOptions = {}): Promise<void> {
  const clean = String(text ?? '').trim();
  if (!clean) {
    opts.onEnd?.();
    return;
  }
  cancelSpeech();
  const token = ++speakToken;
  const rate = opts.rate ?? 1;

  const voiceName = TTS_VOICES[opts.voice === 'B' ? 'B' : 'A'];
  const apiKey = loadSettings().geminiKey.trim();

  // 1) Gemini TTS with the key for EVERY utterance, cached locally by model + voice + text.
  if (apiKey) {
    try {
      const row = await getGeminiAudio(clean, voiceName, apiKey);
      if (token !== speakToken) return;
      if (await playAudioBlob(row, clean, rate, opts, token)) return;
    } catch {
      // API/network failure after retries: use the local fallbacks below.
    }
  }
  if (token !== speakToken) return;

  // 2) Imported edge-tts pack clip (has word timings for karaoke), only when Gemini is not available.
  const packAudio = await getCachedAudio(opts.audioKey);
  if (token !== speakToken) return;
  if (packAudio && (await playAudioBlob(packAudio, clean, rate, opts, token))) return;
  if (token !== speakToken) return;

  // 3) Browser speechSynthesis (nl-NL) with boundary word events, last resort
  if ('speechSynthesis' in window) {
    try {
      const u = new SpeechSynthesisUtterance(clean);
      const voice = pickDutchVoice();
      if (voice) u.voice = voice;
      u.lang = 'nl-NL';
      u.rate = rate;
      u.pitch = 1;
      const ranges = wordRanges(clean);
      let lastIdx = -1;
      u.onboundary = (ev) => {
        if (ev.name && ev.name !== 'word') return;
        const ci = ev.charIndex;
        let idx = ranges.findIndex((r) => ci >= r.start && ci < r.end);
        if (idx < 0) {
          idx = ranges.findIndex((r) => r.start >= ci);
        }
        if (idx >= 0 && idx !== lastIdx) {
          lastIdx = idx;
          opts.onWord?.(idx);
        }
      };
      u.onend = () => {
        if (token === speakToken) {
          currentUtter = null;
          opts.onEnd?.();
        }
      };
      u.onerror = () => {
        if (token === speakToken) opts.onEnd?.();
      };
      currentUtter = u;
      opts.onStart?.();
      window.speechSynthesis.speak(u);
      return;
    } catch {
      /* fall through */
    }
  }

  // No TTS available: simulate word timing so karaoke still advances.
  const words = clean.split(/\s+/);
  opts.onStart?.();
  for (let i = 0; i < words.length; i++) {
    if (token !== speakToken) return;
    opts.onWord?.(i);
    await new Promise((r) => setTimeout(r, Math.max(120, 420 / rate)));
  }
  if (token === speakToken) opts.onEnd?.();
}

/** Speak a single Dutch word (for tap-to-peek popovers). */
export function speakWord(word: string, article?: string | null): void {
  const text = `${article ? article + ' ' : ''}${word}`.trim();
  void speakDutch(text, { rate: 0.9 });
}

// ---------------- Recording & speech-to-text ----------------

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function getSttMode(hasGroqKey: boolean): SttMode {
  if (hasGroqKey) return 'groq';
  if (getSpeechRecognitionCtor()) return 'browser';
  return 'none';
}

export interface RecorderHandle {
  stop: () => Promise<Blob | null>;
  cancel: () => void;
}

/** Start a MediaRecorder capture (mono, echo-cancelled). Auto-stops after maxMs. */
export async function startRecorder(maxMs = 15000): Promise<RecorderHandle> {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
    throw new Error('Recording is not supported on this device.');
  }
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true },
  });
  const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'].find((m) =>
    MediaRecorder.isTypeSupported(m),
  );
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
  const chunks: BlobPart[] = [];
  let stopped = false;
  let resolveStop: ((b: Blob | null) => void) | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const cleanup = () => {
    if (timer) clearTimeout(timer);
    stream.getTracks().forEach((t) => t.stop());
  };

  rec.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };
  rec.onstop = () => {
    stopped = true;
    cleanup();
    const blob = chunks.length ? new Blob(chunks, { type: mime || 'audio/webm' }) : null;
    resolveStop?.(blob);
  };
  rec.onerror = () => {
    cleanup();
    resolveStop?.(null);
  };
  rec.start();
  timer = setTimeout(() => {
    try {
      if (rec.state !== 'inactive') rec.stop();
    } catch {
      /* ignore */
    }
  }, maxMs);

  return {
    stop: () =>
      new Promise<Blob | null>((resolve) => {
        if (stopped || rec.state === 'inactive') {
          cleanup();
          resolve(chunks.length ? new Blob(chunks, { type: mime || 'audio/webm' }) : null);
          return;
        }
        resolveStop = resolve;
        try {
          rec.stop();
        } catch {
          cleanup();
          resolve(null);
        }
      }),
    cancel: () => {
      try {
        if (rec.state !== 'inactive') rec.stop();
      } catch {
        /* ignore */
      }
      cleanup();
    },
  };
}

/** Transcribe with Groq whisper-large-v3-turbo (language=nl). */
export async function transcribeGroq(blob: Blob, apiKey: string): Promise<string> {
  const form = new FormData();
  form.append('file', blob, blob.type.includes('mp4') ? 'opname.mp4' : 'opname.webm');
  form.append('model', 'whisper-large-v3-turbo');
  form.append('language', 'nl');
  form.append('response_format', 'json');
  form.append('temperature', '0');
  const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}` },
    body: form,
  });
  if (!res.ok) {
    const msg = await res.text().catch(() => '');
    throw new Error(`Groq Whisper error (${res.status}): ${msg.slice(0, 120)}`);
  }
  const data = (await res.json()) as { text?: string };
  return (data.text ?? '').trim();
}

/** Live browser SpeechRecognition (nl-NL) fallback. */
export function listenOnceBrowser(lang = 'nl-NL', timeoutMs = 9000): Promise<string> {
  return new Promise((resolve, reject) => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      reject(new Error('Speech recognition is not supported.'));
      return;
    }
    const rec = new Ctor();
    rec.lang = lang;
    rec.interimResults = false;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    let done = false;
    const finish = (text: string) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolve(text);
    };
    const timer = setTimeout(() => {
      try {
        rec.stop();
      } catch {
        /* ignore */
      }
      finish('');
    }, timeoutMs);
    rec.onresult = (ev) => {
      const text = ev.results?.[0]?.[0]?.transcript ?? '';
      finish(String(text).trim());
    };
    rec.onerror = (ev) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      reject(new Error(ev.error === 'not-allowed' ? 'No microphone permission.' : `Speech error: ${ev.error ?? 'unknown'}`));
    };
    rec.onend = () => finish('');
    try {
      rec.start();
    } catch (e) {
      reject(e instanceof Error ? e : new Error('Could not start speech recognition.'));
    }
  });
}

// ---------------- Text comparison helpers ----------------

export function normalizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[^a-zà-öø-ÿ0-9'\s-]/gi, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

export function normalizeText(text: string): string {
  return normalizeWords(text).join(' ');
}

export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  const prev = new Array<number>(n + 1);
  const cur = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    cur[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j++) prev[j] = cur[j];
  }
  return prev[n];
}

export function wordMatches(a: string, b: string): boolean {
  if (a === b) return true;
  const maxLen = Math.max(a.length, b.length);
  if (maxLen >= 7) return levenshtein(a, b) <= 2;
  if (maxLen >= 4) return levenshtein(a, b) <= 1;
  return false;
}

/**
 * Compare the expected Dutch sentence with what the learner said, using a longest-common-subsequence alignment.
 * Words the learner said that are not in the target count against the score, so extra or wrong words lower it.
 * `words` lists what the learner said, each marked good or not.
 */
export function compareSpoken(target: string, heard: string): { score: number; words: { word: string; ok: boolean }[] } {
  const t = normalizeWords(target);
  const h = normalizeWords(heard);
  const n = t.length;
  const m = h.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = wordMatches(t[i], h[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const okHeard = new Array<boolean>(m).fill(false);
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (wordMatches(t[i], h[j]) && dp[i][j] === dp[i + 1][j + 1] + 1) {
      okHeard[j] = true;
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }
  const matched = okHeard.filter(Boolean).length;
  const score = n + m > 0 ? (2 * matched) / (n + m) : 0;
  return { score, words: h.map((word, k) => ({ word, ok: okHeard[k] })) };
}

/** Lenient answer check for typed translations / dictation. */
export function answersMatch(input: string, correct: string): boolean {
  const a = normalizeWords(input);
  const b = normalizeWords(correct);
  if (!a.length) return false;
  if (a.join(' ') === b.join(' ')) return true;
  if (a.length !== b.length) return false;
  return a.every((w, i) => wordMatches(w, b[i]));
}

export function instantiateUnsupportedHint(tag: string): string {
  return `Offline fallback for ${tag}`;
}
