// Low-latency TTS orchestration: play cached or device speech immediately, fetch high-quality remote
// audio in the background, cache it, and deduplicate requests. No serial queue and no retry sleeps.
import type { AudioRow } from '../types';

export interface SpeakHandlers {
  onStart?: () => void;
  onWord?: (index: number) => void;
  onEnd?: () => void;
}

export interface SpeakRequest {
  text: string;
  rate: number;
  voice: 'A' | 'B';
  audioKey?: string;
  handlers?: SpeakHandlers;
}

export type RemoteFailure = 'quota' | 'auth' | 'timeout' | 'network' | 'server' | 'model' | 'other';

export interface RemoteError extends Error {
  kind?: RemoteFailure;
  status?: number;
}

export const REMOTE_TIMEOUT_MS = 8000;
export const QUOTA_COOLDOWN_MS = 10 * 60 * 1000;
export const AUTH_COOLDOWN_MS = 30 * 60 * 1000;

/** Whitespace-normalized cache key text. Punctuation is preserved on purpose. */
export function normalizeSpeechText(text: string): string {
  return String(text ?? '')
    .replace(/\s+/g, ' ')
    .trim();
}

export interface SpeakerDeps {
  now(): number;
  getGeminiKey(): string;
  /** Main TTS model first, then an optional fallback model. */
  getModels(): string[];
  voiceName(voice: 'A' | 'B'): string;
  getPackClip(audioKey?: string): Promise<AudioRow | null>;
  getCachedClip(text: string, voice: 'A' | 'B'): Promise<AudioRow | null>;
  storeClip(text: string, voice: 'A' | 'B', model: string, blob: Blob): Promise<AudioRow>;
  fetchRemote(text: string, voiceName: string, apiKey: string, model: string, timeoutMs: number): Promise<Blob>;
  /** Audio primitives. Each gets the current-token check and resolves when playback finishes. */
  playClip(clip: AudioRow, text: string, rate: number, handlers: SpeakHandlers, isCurrent: () => boolean): Promise<boolean>;
  playLocal(text: string, rate: number, handlers: SpeakHandlers, isCurrent: () => boolean): Promise<boolean>;
  simulate(text: string, rate: number, handlers: SpeakHandlers, isCurrent: () => boolean): Promise<void>;
  stopPlayback(): void;
}

export interface TtsMetrics {
  speaks: number;
  cacheHits: number;
  cacheMisses: number;
  dedupeHits: number;
  remoteRequests: number;
  remoteOk: number;
  remoteFailed: number;
  rateLimited: number;
  timeouts: number;
  localStarts: number;
  fallbackReasons: Record<string, number>;
  lastTapToStartMs: number | null;
  lastPath: string | null;
  log: { at: number; event: string; detail?: string }[];
}

function emptyMetrics(): TtsMetrics {
  return {
    speaks: 0,
    cacheHits: 0,
    cacheMisses: 0,
    dedupeHits: 0,
    remoteRequests: 0,
    remoteOk: 0,
    remoteFailed: 0,
    rateLimited: 0,
    timeouts: 0,
    localStarts: 0,
    fallbackReasons: {},
    lastTapToStartMs: null,
    lastPath: null,
    log: [],
  };
}

export function classifyRemoteError(error: unknown): RemoteFailure {
  if (!error) return 'other';
  const e = error as RemoteError;
  if (e.kind) return e.kind;
  if (e.name === 'AbortError' || /timeout|abort/i.test(e.message ?? '')) return 'timeout';
  const status = e.status;
  if (status === 429) return 'quota';
  if (status === 400 || status === 401 || status === 403) return 'auth';
  if (status === 404) return 'model';
  if (typeof status === 'number' && status >= 500) return 'server';
  if (/quota|rate limit/i.test(e.message ?? '')) return 'quota';
  if (/failed to fetch|network/i.test(e.message ?? '')) return 'network';
  return 'other';
}

export interface Speaker {
  speak(req: SpeakRequest): Promise<void>;
  prefetch(text: string, voice: 'A' | 'B'): void;
  cancel(): void;
  isGeminiCoolingDown(): boolean;
  metrics: TtsMetrics;
}

export function createSpeaker(deps: SpeakerDeps): Speaker {
  const metrics = emptyMetrics();
  let token = 0;
  let cooldownUntil = 0;
  let cooldownKey = '';
  const inflight = new Map<string, Promise<AudioRow | null>>();

  const note = (event: string, detail?: string) => {
    if (metrics.log.length > 200) metrics.log.splice(0, 100);
    metrics.log.push({ at: deps.now(), event, detail });
  };
  const countFallback = (reason: string) => {
    metrics.fallbackReasons[reason] = (metrics.fallbackReasons[reason] ?? 0) + 1;
  };

  const coolingDown = (apiKey: string) => Boolean(apiKey) && deps.now() < cooldownUntil && cooldownKey === apiKey;

  /** Fetch remote audio for text and store it. Shared between taps and prefetch. Never throws. */
  const fetchAndCache = (text: string, voice: 'A' | 'B'): Promise<AudioRow | null> => {
    const apiKey = deps.getGeminiKey();
    if (!apiKey) return Promise.resolve(null);
    if (coolingDown(apiKey)) {
      note('remote-skipped', 'cooling down after a refusal');
      return Promise.resolve(null);
    }
    const norm = normalizeSpeechText(text);
    const dedupeKey = `${voice}|${norm}`;
    const existing = inflight.get(dedupeKey);
    if (existing) {
      metrics.dedupeHits++;
      note('dedupe-hit');
      return existing;
    }
    const models = deps.getModels().filter(Boolean).slice(0, 2);
    const run = (async (): Promise<AudioRow | null> => {
      for (let i = 0; i < models.length; i++) {
        const model = models[i];
        const started = deps.now();
        metrics.remoteRequests++;
        try {
          const blob = await deps.fetchRemote(text, deps.voiceName(voice), apiKey, model, REMOTE_TIMEOUT_MS);
          const row = await deps.storeClip(text, voice, model, blob);
          metrics.remoteOk++;
          note('remote-ok', `${model} in ${deps.now() - started}ms`);
          return row;
        } catch (e) {
          const kind = classifyRemoteError(e);
          metrics.remoteFailed++;
          note('remote-fail', `${kind} on ${model} after ${deps.now() - started}ms`);
          if (kind === 'quota' || kind === 'auth') {
            // Retrying a refused key or exhausted quota only adds delay. Pause Gemini TTS and use device speech.
            metrics.rateLimited++;
            countFallback(kind);
            cooldownUntil = deps.now() + (kind === 'quota' ? QUOTA_COOLDOWN_MS : AUTH_COOLDOWN_MS);
            cooldownKey = apiKey;
            return null;
          }
          if (kind === 'timeout') {
            metrics.timeouts++;
            countFallback('remote-timeout');
            // A second model would only make the learner wait longer.
            return null;
          }
          if (kind === 'network') {
            countFallback('offline');
            return null;
          }
          // Server/model errors may not affect the fallback model: try it once.
        }
      }
      return null;
    })();
    inflight.set(dedupeKey, run);
    void run.finally(() => {
      if (inflight.get(dedupeKey) === run) inflight.delete(dedupeKey);
    });
    return run;
  };

  const cancel = () => {
    token++;
    deps.stopPlayback();
  };

  const speak = async (req: SpeakRequest): Promise<void> => {
    const text = normalizeSpeechText(req.text);
    const handlers = req.handlers ?? {};
    if (!text) {
      handlers.onEnd?.();
      return;
    }
    cancel();
    const myToken = ++token;
    const isCurrent = () => myToken === token;
    const startedAt = deps.now();
    metrics.speaks++;

    let markedStart = false;
    const guarded: SpeakHandlers = {
      onStart: () => {
        if (!isCurrent()) return;
        if (!markedStart) {
          markedStart = true;
          metrics.lastTapToStartMs = deps.now() - startedAt;
        }
        handlers.onStart?.();
      },
      onWord: (i) => {
        if (isCurrent()) handlers.onWord?.(i);
      },
      onEnd: () => {
        if (isCurrent()) handlers.onEnd?.();
      },
    };

    // 1) Cached audio: imported offline pack first, then a stored high-quality clip.
    let clip = await deps.getPackClip(req.audioKey).catch(() => null);
    if (!isCurrent()) return;
    if (!clip) clip = await deps.getCachedClip(text, req.voice).catch(() => null);
    if (!isCurrent()) return;

    if (clip) {
      metrics.cacheHits++;
      metrics.lastPath = 'cache';
      note('cache-hit', clip.mime || 'clip');
      const played = await deps.playClip(clip, text, req.rate, guarded, isCurrent);
      if (played) return;
      countFallback('cache-play-failed');
      note('cache-play-failed');
    } else {
      metrics.cacheMisses++;
    }
    if (!isCurrent()) return;

    // 2) Start the remote request in the background; it must never delay local speech.
    const remote = fetchAndCache(text, req.voice).catch(() => null);

    // 3) Immediate device voice (browser nl-NL voice or native text-to-speech).
    const localPlayed = await deps.playLocal(text, req.rate, guarded, isCurrent);
    if (!isCurrent()) return;
    if (localPlayed) {
      metrics.localStarts++;
      metrics.lastPath = 'local';
      note('local-played');
      return;
    }
    countFallback('no-local-voice');

    // 4) No device voice: wait for the cached/remote clip, then simulate timing as the last resort.
    const row = await remote;
    if (!isCurrent()) return;
    if (row) {
      metrics.lastPath = 'remote';
      const played = await deps.playClip(row, text, req.rate, guarded, isCurrent);
      if (played) return;
    }
    if (!isCurrent()) return;
    countFallback('silent-timing');
    metrics.lastPath = 'simulated';
    note('simulated');
    await deps.simulate(text, req.rate, guarded, isCurrent);
  };

  const prefetch = (text: string, voice: 'A' | 'B') => {
    const clean = normalizeSpeechText(text);
    if (!clean) return;
    // No key or an active cooldown: nothing to fetch, and no database lookup needed.
    const apiKey = deps.getGeminiKey();
    if (!apiKey || coolingDown(apiKey)) return;
    // Skip if a stored clip already exists; fetchAndCache handles dedupe and the quota cooldown.
    void deps
      .getCachedClip(clean, voice)
      .then((row) => {
        if (row) return null;
        return fetchAndCache(clean, voice);
      })
      .catch(() => undefined);
  };

  return {
    speak,
    prefetch,
    cancel,
    isGeminiCoolingDown: () => coolingDown(deps.getGeminiKey()),
    metrics,
  };
}
