// Audio & speech pipeline.
// Playback order: cached clip (imported pack or stored Gemini clip) -> device Dutch voice immediately
// (browser speechSynthesis or native Android TTS) -> remote Gemini TTS (cached for next time) -> silent timing.
// Also: MediaRecorder + Groq Whisper / SpeechRecognition for speech-to-text.
import { Capacitor } from '@capacitor/core';
import { TextToSpeech } from '@capacitor-community/text-to-speech';
import { db } from '../db/dexie';
import type { AudioRow, SttMode } from '../types';
import { loadSettings } from '../state/settings';
import { getGeminiKey } from '../state/keys';
import { DEFAULT_TTS_MODEL, TTS_FALLBACK_MODELS, TTS_VOICES } from './defaults';
import {
  createSpeaker,
  normalizeSpeechText,
  type RemoteError,
  type SpeakHandlers,
  type TtsMetrics,
} from './ttsCore';

export interface SpeakOptions {
  rate?: number;
  audioKey?: string;
  /** 'A' = Kore (default narrator), 'B' = Puck (second voice in dialogues). */
  voice?: 'A' | 'B';
  onWord?: (index: number) => void;
  onEnd?: () => void;
  onStart?: () => void;
}

const TTS_CACHE_PREFIX = 'tts:v2:';
const MAX_TTS_CACHE_ROWS = 800;
const TTS_MODELS = [DEFAULT_TTS_MODEL, ...TTS_FALLBACK_MODELS];

let currentUrl: string | null = null;
let currentUtter: SpeechSynthesisUtterance | null = null;
let audioEl: HTMLAudioElement | null = null;
let dutchVoice: SpeechSynthesisVoice | null = null;
let voicesWired = false;

function clampRate(rate: number): number {
  return Math.min(2, Math.max(0.5, Number.isFinite(rate) ? rate : 1));
}

function isNativeApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

// ---------- Browser voices (web) ----------
function isDutchLang(lang: string): boolean {
  return /^nl(-|$)/i.test(lang || '');
}

function dutchBrowserVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  return window.speechSynthesis.getVoices().filter((v) => isDutchLang(v.lang));
}

function pickDutchVoice(preferredId?: string): SpeechSynthesisVoice | null {
  const voices = dutchBrowserVoices();
  if (preferredId) {
    const chosen = voices.find((v) => v.voiceURI === preferredId || v.name === preferredId);
    if (chosen) return chosen;
  }
  return (
    voices.find((v) => v.lang.toLowerCase() === 'nl-nl') ??
    voices.find((v) => v.lang.toLowerCase().startsWith('nl')) ??
    null
  );
}

/** Warm up the voice list early (Chrome loads voices async) and listen for late arrivals. */
export function warmUpSpeech(): void {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    if (!voicesWired) {
      voicesWired = true;
      synth.addEventListener?.('voiceschanged', () => {
        dutchVoice = pickDutchVoice(loadSettings().deviceVoice);
      });
    }
    dutchVoice = pickDutchVoice(loadSettings().deviceVoice);
    synth.getVoices();
  } catch {
    /* ignore */
  }
}

/** Name of the selected Dutch browser voice that is ready, or null. */
export function getBrowserVoiceName(): string | null {
  try {
    const pref = loadSettings().deviceVoice;
    const chosen = pref ? pickDutchVoice(pref) : null;
    if (chosen) {
      dutchVoice = chosen;
      return chosen.name;
    }
    if (!dutchVoice) dutchVoice = pickDutchVoice();
    return dutchVoice?.name ?? null;
  } catch {
    return null;
  }
}

export interface VoiceOption {
  id: string;
  label: string;
  kind: 'device' | 'gemini';
}

/** Real voices that exist on this device (Dutch only), for the Settings picker. */
export async function listAvailableVoices(): Promise<VoiceOption[]> {
  const out: VoiceOption[] = [];
  if (isNativeApp()) {
    try {
      const res = await TextToSpeech.getSupportedVoices();
      for (const v of res.voices ?? []) {
        if (!isDutchLang(v.lang)) continue;
        out.push({ id: v.name, label: `${v.name} (${v.lang})`, kind: 'device' });
      }
    } catch {
      /* no native voice list */
    }
  } else {
    for (const v of dutchBrowserVoices()) {
      out.push({ id: v.voiceURI || v.name, label: `${v.name} (${v.lang})`, kind: 'device' });
    }
  }
  return out;
}

// ---------- Native TTS (Android/iOS WebView has no working speechSynthesis) ----------
let nativeTtsSupported: boolean | null = null;
let nativeTtsCheckedAt = 0;
let nativeRangeWired = false;
let nativeOnWord: ((start: number) => void) | null = null;

async function canUseNativeTts(): Promise<boolean> {
  if (!isNativeApp()) return false;
  if (nativeTtsSupported === true) return true;
  // The engine may still be starting on the first call, so a false answer is re-checked after a short pause.
  if (nativeTtsCheckedAt && Date.now() - nativeTtsCheckedAt < 4000) return false;
  nativeTtsCheckedAt = Date.now();
  try {
    const res = await TextToSpeech.isLanguageSupported({ lang: 'nl-NL' });
    nativeTtsSupported = Boolean(res.supported);
  } catch {
    nativeTtsSupported = false;
  }
  return nativeTtsSupported === true;
}

async function wireNativeRange(): Promise<void> {
  if (nativeRangeWired) return;
  nativeRangeWired = true;
  try {
    await TextToSpeech.addListener('onRangeStart', (info) => {
      nativeOnWord?.(info.start);
    });
  } catch {
    /* word highlighting stays off; audio still plays */
  }
}

// ---------- Word helpers ----------
function wordRanges(text: string): { word: string; start: number; end: number }[] {
  const out: { word: string; start: number; end: number }[] = [];
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) out.push({ word: m[0], start: m.index, end: m.index + m[0].length });
  return out;
}

function wordIndexAt(ranges: { start: number; end: number }[], charIndex: number): number {
  let idx = ranges.findIndex((r) => charIndex >= r.start && charIndex < r.end);
  if (idx < 0) idx = ranges.findIndex((r) => r.start >= charIndex);
  return idx;
}

// ---------- Audio cache ----------
function ttsKey(model: string, voiceName: string, text: string): string {
  return `${TTS_CACHE_PREFIX}${model}:${voiceName}:${normalizeSpeechText(text)}`;
}

export async function getCachedAudio(key?: string): Promise<AudioRow | null> {
  if (!key) return null;
  try {
    return (await db.audioBlobs.get(key)) ?? null;
  } catch {
    return null;
  }
}

async function getCachedClip(text: string, voice: 'A' | 'B'): Promise<AudioRow | null> {
  const voiceName = TTS_VOICES[voice];
  const clean = normalizeSpeechText(text);
  for (const model of TTS_MODELS) {
    try {
      const v2 = await db.audioBlobs.get(ttsKey(model, voiceName, clean));
      if (v2) return v2;
      // Rows written by older versions used the unnormalized text and no version prefix.
      const legacy = await db.audioBlobs.get(`tts:${model}:${voiceName}:${text.trim()}`);
      if (legacy) return legacy;
    } catch {
      /* ignore lookup errors */
    }
  }
  return null;
}

let pruning = false;
async function pruneTtsCache(): Promise<void> {
  if (pruning) return;
  pruning = true;
  try {
    const rows = await db.audioBlobs.filter((r) => r.key.startsWith(TTS_CACHE_PREFIX)).sortBy('createdAt');
    if (rows.length > MAX_TTS_CACHE_ROWS) {
      const excess = rows.slice(0, rows.length - MAX_TTS_CACHE_ROWS).map((r) => r.key);
      await db.audioBlobs.bulkDelete(excess);
    }
  } catch {
    /* ignore prune errors */
  } finally {
    pruning = false;
  }
}

async function storeClip(text: string, voice: 'A' | 'B', model: string, blob: Blob): Promise<AudioRow> {
  const clean = normalizeSpeechText(text);
  const row: AudioRow = {
    key: ttsKey(model, TTS_VOICES[voice], clean),
    text: clean,
    blob,
    mime: blob.type || 'audio/wav',
    voice: TTS_VOICES[voice],
    createdAt: Date.now(),
  };
  await db.audioBlobs.put(row).catch(() => undefined);
  void pruneTtsCache();
  return row;
}

// ---------- Remote Gemini TTS ----------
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

async function fetchRemoteTts(text: string, voiceName: string, apiKey: string, model: string, timeoutMs: number): Promise<Blob> {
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
    if (!res.ok) {
      const err = new Error(`Gemini TTS ${res.status}`) as RemoteError;
      err.status = res.status;
      throw err;
    }
    const data = (await res.json()) as GeminiTtsResponse;
    const inline = (data.candidates?.[0]?.content?.parts ?? [])
      .map((p) => p.inlineData)
      .find((x): x is GeminiInlineData => Boolean(x?.data));
    if (!inline?.data) throw new Error(data.error?.message ?? 'No audio received.');
    return base64ToBlob(inline.data, inline.mimeType || 'audio/wav');
  } catch (e) {
    const err = e as RemoteError;
    if (err?.name === 'AbortError') {
      const timeout = new Error('Gemini TTS timeout') as RemoteError;
      timeout.kind = 'timeout';
      throw timeout;
    }
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

// ---------- Playback primitives ----------
function getAudioEl(): HTMLAudioElement | null {
  if (typeof Audio === 'undefined') return null;
  if (!audioEl) audioEl = new Audio();
  return audioEl;
}

function stopPlayback(): void {
  try {
    if (audioEl) {
      audioEl.onended = null;
      audioEl.ontimeupdate = null;
      audioEl.onerror = null;
      audioEl.pause();
    }
    if (currentUrl) {
      URL.revokeObjectURL(currentUrl);
      currentUrl = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    currentUtter = null;
    nativeOnWord = null;
    if (isNativeApp()) void TextToSpeech.stop().catch(() => undefined);
  } catch {
    /* ignore */
  }
}

/** Play a stored audio blob (offline pack clip with word timings, or stored Gemini TTS wav). */
async function playClip(clip: AudioRow, text: string, rate: number, handlers: SpeakHandlers, isCurrent: () => boolean): Promise<boolean> {
  let url: string | null = null;
  try {
    const el = getAudioEl();
    if (!el) return false;
    stopPlayback();
    url = URL.createObjectURL(clip.blob);
    currentUrl = url;
    el.src = url;
    el.playbackRate = clampRate(rate);
    const words = clip.words && clip.words.length ? clip.words : null;
    el.ontimeupdate = () => {
      if (!isCurrent()) return;
      const t = el.currentTime;
      if (words) {
        let idx = -1;
        for (let i = 0; i < words.length; i++) {
          if (t >= words[i].start) idx = i;
          else break;
        }
        if (idx >= 0) handlers.onWord?.(idx);
      } else if (Number.isFinite(el.duration) && el.duration > 0) {
        const frac = t / el.duration;
        const total = text.split(/\s+/).length;
        handlers.onWord?.(Math.min(total - 1, Math.floor(frac * total)));
      }
    };
    const cleanup = () => {
      if (currentUrl === url) {
        if (url) URL.revokeObjectURL(url);
        currentUrl = null;
      }
    };
    el.onended = () => {
      cleanup();
      handlers.onEnd?.();
    };
    el.onerror = () => {
      cleanup();
      handlers.onEnd?.();
    };
    handlers.onStart?.();
    await el.play();
    return true;
  } catch {
    if (url && currentUrl === url) {
      URL.revokeObjectURL(url);
      currentUrl = null;
    }
    return false;
  }
}

async function selectedNativeVoiceIndex(): Promise<number | undefined> {
  const pref = loadSettings().deviceVoice;
  if (!pref) return undefined;
  try {
    const res = await TextToSpeech.getSupportedVoices();
    const list = res.voices ?? [];
    const idx = list.findIndex((v) => v.name === pref || v.voiceURI === pref);
    return idx >= 0 ? idx : undefined;
  } catch {
    return undefined;
  }
}

async function playNativeTts(text: string, rate: number, handlers: SpeakHandlers): Promise<boolean> {
  try {
    await wireNativeRange();
    const voiceIndex = await selectedNativeVoiceIndex();
    const ranges = wordRanges(text);
    nativeOnWord = (start) => {
      const idx = wordIndexAt(ranges, start);
      if (idx >= 0) handlers.onWord?.(idx);
    };
    handlers.onStart?.();
    let guard: ReturnType<typeof setTimeout> | null = null;
    try {
      await Promise.race([
        TextToSpeech.speak({
          text,
          lang: 'nl-NL',
          rate: clampRate(rate * 0.95),
          pitch: 1,
          volume: 1,
          queueStrategy: 0,
          ...(voiceIndex !== undefined ? { voice: voiceIndex } : {}),
        }),
        new Promise<void>((resolve) => {
          // Safety timer in case the native engine never reports completion.
          guard = setTimeout(resolve, Math.max(4000, (text.length * 110) / rate + 3000));
        }),
      ]);
    } finally {
      if (guard) clearTimeout(guard);
      nativeOnWord = null;
    }
    handlers.onEnd?.();
    return true;
  } catch (e) {
    nativeOnWord = null;
    console.warn('[tts] Native speech failed', e);
    return false;
  }
}

function playBrowserSpeech(text: string, rate: number, handlers: SpeakHandlers): Promise<boolean> {
  return new Promise<boolean>((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve(false);
      return;
    }
    const synth = window.speechSynthesis;
    const pref = loadSettings().deviceVoice;
    const voice = (pref ? pickDutchVoice(pref) : null) ?? dutchVoice ?? pickDutchVoice();
    if (!voice) {
      resolve(false);
      return;
    }
    let started = false;
    let settled = false;
    let startTimer: ReturnType<typeof setTimeout> | null = null;
    const settle = (ok: boolean) => {
      if (settled) return;
      settled = true;
      if (startTimer) clearTimeout(startTimer);
      resolve(ok);
    };
    const markStart = () => {
      if (started) return;
      started = true;
      if (startTimer) clearTimeout(startTimer);
      handlers.onStart?.();
    };
    try {
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.voice = voice;
      u.lang = voice.lang || 'nl-NL';
      u.rate = clampRate(rate);
      u.pitch = 1;
      const ranges = wordRanges(text);
      let lastIdx = -1;
      u.onstart = () => {
        currentUtter = u;
        markStart();
      };
      u.onboundary = (ev) => {
        if (ev.name && ev.name !== 'word') return;
        const idx = wordIndexAt(ranges, ev.charIndex);
        if (idx >= 0 && idx !== lastIdx) {
          lastIdx = idx;
          handlers.onWord?.(idx);
        }
      };
      const done = () => {
        if (currentUtter === u) currentUtter = null;
        if (started) handlers.onEnd?.();
        settle(started);
      };
      u.onend = done;
      u.onerror = done;
      currentUtter = u;
      // Some engines skip onstart; mark the start shortly after so karaoke timers keep moving.
      startTimer = setTimeout(markStart, 700);
      synth.speak(u);
    } catch {
      if (currentUtter) currentUtter = null;
      settle(false);
    }
  });
}

async function playLocal(text: string, rate: number, handlers: SpeakHandlers, isCurrent: () => boolean): Promise<boolean> {
  if (isCurrent() && (await canUseNativeTts())) {
    if (!isCurrent()) return false;
    return playNativeTts(text, rate, handlers);
  }
  if (!isCurrent()) return false;
  return playBrowserSpeech(text, rate, handlers);
}

/** Last resort: no voice and no remote audio. Advance word timing so karaoke still moves. */
async function simulateTiming(text: string, rate: number, handlers: SpeakHandlers, isCurrent: () => boolean): Promise<void> {
  const words = text.split(/\s+/);
  handlers.onStart?.();
  for (let i = 0; i < words.length; i++) {
    if (!isCurrent()) return;
    handlers.onWord?.(i);
    await new Promise((r) => setTimeout(r, Math.max(120, 420 / rate)));
  }
  if (isCurrent()) handlers.onEnd?.();
}

const speaker = createSpeaker({
  now: () => Date.now(),
  getGeminiKey,
  getModels: () => TTS_MODELS,
  voiceName: (voice) => TTS_VOICES[voice],
  getPackClip: (audioKey) => getCachedAudio(audioKey),
  getCachedClip,
  storeClip,
  fetchRemote: fetchRemoteTts,
  playClip: (clip, text, rate, handlers, isCurrent) => playClip(clip, text, rate, handlers, isCurrent),
  playLocal,
  simulate: simulateTiming,
  stopPlayback,
});

/**
 * The selected voice wins over the voice hint from a dialogue line.
 * Only Gemini A keeps the second voice for speaker B; Gemini B is used for everything.
 * Automatic mode keeps speaker B as the second voice for Gemini fallback.
 */
function resolveVoice(explicit?: 'A' | 'B'): { mode: 'auto' | 'device' | 'gemini'; voice: 'A' | 'B' } {
  let setting: ReturnType<typeof loadSettings>['ttsVoice'];
  try {
    setting = loadSettings().ttsVoice;
  } catch {
    setting = 'device';
  }
  const lineVoice: 'A' | 'B' = explicit === 'B' ? 'B' : 'A';
  if (setting === 'A') return { mode: 'gemini', voice: lineVoice };
  if (setting === 'B') return { mode: 'gemini', voice: 'B' };
  if (setting === 'auto') return { mode: 'auto', voice: lineVoice };
  return { mode: 'device', voice: lineVoice };
}

function ttsDebugEnabled(): boolean {
  try {
    return localStorage.getItem('oranje.tts.debug') === '1';
  } catch {
    return false;
  }
}

/** Speak Dutch text. Resolves when playback of the chosen path is finished. */
export async function speakDutch(text: string, opts: SpeakOptions = {}): Promise<void> {
  const clean = normalizeSpeechText(text);
  if (!clean) {
    opts.onEnd?.();
    return;
  }
  const selected = resolveVoice(opts.voice);
  await speaker.speak({
    text: clean,
    rate: opts.rate ?? 1,
    voice: selected.voice,
    mode: selected.mode,
    audioKey: opts.audioKey,
    handlers: { onStart: opts.onStart, onWord: opts.onWord, onEnd: opts.onEnd },
  });
  if (ttsDebugEnabled()) {
    const m = getTtsMetrics();
    console.debug(
      '[tts]',
      JSON.stringify({
        path: m.lastPath,
        tapToStartMs: m.lastTapToStartMs,
        cacheHits: m.cacheHits,
        cacheMisses: m.cacheMisses,
        dedupeHits: m.dedupeHits,
        remoteRequests: m.remoteRequests,
        rateLimited: m.rateLimited,
        timeouts: m.timeouts,
        localStarts: m.localStarts,
      }),
    );
  }
}

export function cancelSpeech(): void {
  speaker.cancel();
}

/** Warm the cache for text that will likely be played soon. Never plays audio. */
export function prefetchSpeech(texts: string | string[], voice?: 'A' | 'B'): void {
  let setting: ReturnType<typeof loadSettings>['ttsVoice'];
  try {
    setting = loadSettings().ttsVoice;
  } catch {
    setting = 'device';
  }
  // Do not fill the Gemini cache when a device voice will play; that is what made single words change voice.
  if (setting === 'device') return;
  if (setting === 'auto' && (isNativeApp() || getBrowserVoiceName())) return;
  const list = Array.isArray(texts) ? texts : [texts];
  const lineVoice: 'A' | 'B' = voice === 'B' ? 'B' : 'A';
  const v: 'A' | 'B' = setting === 'B' ? 'B' : lineVoice;
  for (const t of list) speaker.prefetch(t, v);
}

export function getTtsMetrics(): TtsMetrics {
  return speaker.metrics;
}

export interface TtsStatus {
  nativePlatform: boolean;
  nativeDutchAvailable: boolean | null;
  browserVoice: string | null;
  geminiKeyConfigured: boolean;
  geminiCoolingDown: boolean;
  cachedClips: number;
  packClips: number;
}

/** Status of each playback path, for the Settings page. */
export async function getTtsStatus(): Promise<TtsStatus> {
  let cachedClips = 0;
  let packClips = 0;
  try {
    const all = await db.audioBlobs.toArray();
    cachedClips = all.filter((r) => r.key.startsWith(TTS_CACHE_PREFIX) || r.key.startsWith('tts:')).length;
    packClips = all.length - cachedClips;
  } catch {
    /* ignore */
  }
  const native = isNativeApp();
  return {
    nativePlatform: native,
    // Check now if it was not checked yet, so Settings never claims a voice exists before testing it.
    nativeDutchAvailable: native ? await canUseNativeTts() : null,
    browserVoice: native ? null : getBrowserVoiceName(),
    geminiKeyConfigured: Boolean(getGeminiKey()),
    geminiCoolingDown: speaker.isGeminiCoolingDown(),
    cachedClips,
    packClips,
  };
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
    if (res.status === 401 || res.status === 403) throw new Error('Groq rejected this key. Check it in Settings.');
    if (res.status === 429) throw new Error('Groq rate limit reached. Wait a moment or type your answer.');
    throw new Error(`Groq Whisper error (${res.status}). Try again, or type your answer.`);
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

/** Lenient answer check for typed translations / dictation. Ignores punctuation, capitalization and minor typos. */
export function answersMatch(input: string, correct: string): boolean {
  const a = normalizeWords(input);
  const b = normalizeWords(correct);
  if (!a.length) return false;
  if (a.join(' ') === b.join(' ')) return true;
  if (a.length !== b.length) return false;
  return a.every((w, i) => wordMatches(w, b[i]));
}
