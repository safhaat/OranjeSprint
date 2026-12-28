import { describe, expect, it, vi } from 'vitest';
import type { AudioRow } from '../types';
import { AUTH_COOLDOWN_MS, QUOTA_COOLDOWN_MS, createSpeaker, type SpeakerDeps } from './ttsCore';

function clip(text: string): AudioRow {
  return { key: `tts:${text}`, text, blob: new Blob(['x']), mime: 'audio/mpeg', createdAt: 1 };
}

function makeDeps(over: Partial<SpeakerDeps> = {}) {
  let now = 1_000_000;
  const cache = new Map<string, AudioRow>();
  const order: string[] = [];
  const deps: SpeakerDeps = {
    now: () => now,
    getGeminiKey: () => 'AIzaTESTKEY1234567890',
    getModels: () => ['gemini-tts-main', 'gemini-tts-fallback'],
    voiceName: (v) => (v === 'A' ? 'Kore' : 'Puck'),
    getPackClip: async () => null,
    getCachedClip: async (text, voice) => cache.get(`${voice}|${text}`) ?? null,
    storeClip: async (text, voice, _model, blob) => {
      const row: AudioRow = { key: `tts:v2:${voice}:${text}`, text, blob, mime: 'audio/mpeg', voice, createdAt: now };
      cache.set(`${voice}|${text}`, row);
      return row;
    },
    fetchRemote: vi.fn(async (text: string) => {
      order.push(`fetch:${text}`);
      return new Blob(['audio']);
    }),
    playClip: vi.fn(async (_clip, text) => {
      order.push(`playClip:${text}`);
      return true;
    }),
    playLocal: vi.fn(async (text, _rate, handlers) => {
      order.push(`playLocal:${text}`);
      handlers.onStart?.();
      return true;
    }),
    simulate: vi.fn(async () => undefined),
    stopPlayback: vi.fn(),
    ...over,
  };
  return {
    deps,
    order,
    cache,
    advance: (ms: number) => {
      now += ms;
    },
  };
}

describe('ttsCore: voice selection', () => {
  it('gemini mode cold cache: fetches the chosen voice and plays the clip, not the device voice', async () => {
    const h = makeDeps();
    const speaker = createSpeaker(h.deps);
    await speaker.speak({ text: 'Hallo wereld', rate: 1, voice: 'B', mode: 'gemini' });
    expect(h.order).toEqual(['fetch:Hallo wereld', 'playClip:Hallo wereld']);
    expect(h.deps.playLocal).not.toHaveBeenCalled();
    expect(speaker.metrics.lastPath).toBe('remote');
  });

  it('gemini mode cache hit: plays the stored clip directly, no device voice and no remote request', async () => {
    const h = makeDeps();
    h.cache.set('A|Goedemorgen', clip('Goedemorgen'));
    const speaker = createSpeaker(h.deps);
    await speaker.speak({ text: 'Goedemorgen', rate: 1, voice: 'A', mode: 'gemini' });
    expect(h.order).toEqual(['playClip:Goedemorgen']);
    expect(speaker.metrics.cacheHits).toBe(1);
    expect(speaker.metrics.lastPath).toBe('cache');
    expect(h.deps.fetchRemote).not.toHaveBeenCalled();
  });

  it('gemini mode second tap after a cold start uses the stored clip', async () => {
    const h = makeDeps();
    const speaker = createSpeaker(h.deps);
    await speaker.speak({ text: 'Dank je', rate: 1, voice: 'A', mode: 'gemini' });
    await new Promise((r) => setTimeout(r, 0));
    h.order.length = 0;
    await speaker.speak({ text: 'Dank je', rate: 1, voice: 'A', mode: 'gemini' });
    expect(h.order).toEqual(['playClip:Dank je']);
    expect(h.deps.fetchRemote).toHaveBeenCalledTimes(1);
  });

  it('device mode: uses the device voice even when a Gemini clip is cached', async () => {
    const h = makeDeps();
    h.cache.set('A|huis', clip('huis'));
    const speaker = createSpeaker(h.deps);
    await speaker.speak({ text: 'huis', rate: 1, voice: 'A', mode: 'device', audioKey: 'word:huis' });
    expect(h.order).toEqual(['playLocal:huis']);
    expect(h.deps.fetchRemote).not.toHaveBeenCalled();
    expect(speaker.metrics.lastPath).toBe('local');
  });

  it('device mode without a device voice falls back to the Gemini clip', async () => {
    const h = makeDeps({ playLocal: vi.fn(async () => false) });
    const speaker = createSpeaker(h.deps);
    await speaker.speak({ text: 'Alleen remote', rate: 1, voice: 'A', mode: 'device' });
    expect(h.order).toEqual(['fetch:Alleen remote', 'playClip:Alleen remote']);
    expect(speaker.metrics.lastPath).toBe('remote');
  });

  it('auto mode: plays the pack clip, then the device voice, and does not fetch Gemini in the background', async () => {
    const pack = { ...clip('Hallo'), key: 'd1:read' };
    const h = makeDeps({ getPackClip: async (key) => (key === 'd1:read' ? pack : null) });
    const speaker = createSpeaker(h.deps);
    await speaker.speak({ text: 'Hallo', rate: 1, voice: 'A', mode: 'auto', audioKey: 'd1:read' });
    expect(h.order).toEqual(['playClip:Hallo']);
    expect(h.deps.fetchRemote).not.toHaveBeenCalled();
    h.order.length = 0;
    await speaker.speak({ text: 'Hallo', rate: 1, voice: 'A', mode: 'auto' });
    expect(h.order).toEqual(['playLocal:Hallo']);
  });

  it('auto mode without a device voice: uses the stored or remote Gemini clip', async () => {
    const h = makeDeps({ playLocal: vi.fn(async () => false) });
    h.cache.set('A|Welkom', clip('Welkom'));
    const speaker = createSpeaker(h.deps);
    await speaker.speak({ text: 'Welkom', rate: 1, voice: 'A', mode: 'auto' });
    expect(h.order).toEqual(['playClip:Welkom']);
    h.order.length = 0;
    await speaker.speak({ text: 'Dag', rate: 1, voice: 'A', mode: 'auto' });
    expect(h.order).toEqual(['fetch:Dag', 'playClip:Dag']);
  });
});

describe('ttsCore: low-latency playback and fallbacks', () => {
  it('prefetch without a Gemini key does not touch the cache or the network', async () => {
    const getCachedClip = vi.fn(async () => null);
    const h = makeDeps({ getGeminiKey: () => '', getCachedClip });
    const speaker = createSpeaker(h.deps);
    speaker.prefetch('Hallo', 'A');
    await new Promise((r) => setTimeout(r, 0));
    expect(getCachedClip).not.toHaveBeenCalled();
    expect(h.deps.fetchRemote).not.toHaveBeenCalled();
  });

  it('dedupes identical prefetch and tap into one remote request', async () => {
    const h = makeDeps({ fetchRemote: vi.fn(async () => new Blob(['a'])) });
    const speaker = createSpeaker(h.deps);
    speaker.prefetch('Welkom thuis', 'A');
    speaker.prefetch('Welkom thuis', 'A');
    await speaker.speak({ text: 'Welkom  thuis ', rate: 1, voice: 'A', mode: 'gemini' });
    await new Promise((r) => setTimeout(r, 0));
    expect(h.deps.fetchRemote).toHaveBeenCalledTimes(1);
  });

  it('quota error starts a 10 minute cooldown and stops further remote calls', async () => {
    const err = Object.assign(new Error('quota'), { status: 429 });
    const h = makeDeps({ fetchRemote: vi.fn(async () => Promise.reject(err)) });
    const speaker = createSpeaker(h.deps);
    await speaker.speak({ text: 'Een', rate: 1, voice: 'A', mode: 'gemini' });
    await new Promise((r) => setTimeout(r, 0));
    expect(speaker.isGeminiCoolingDown()).toBe(true);
    expect(speaker.metrics.rateLimited).toBe(1);
    await speaker.speak({ text: 'Twee', rate: 1, voice: 'A', mode: 'gemini' });
    speaker.prefetch('Drie', 'A');
    await new Promise((r) => setTimeout(r, 0));
    expect(h.deps.fetchRemote).toHaveBeenCalledTimes(1);
    // After the cooldown the remote path is tried again.
    h.advance(QUOTA_COOLDOWN_MS + 1);
    expect(speaker.isGeminiCoolingDown()).toBe(false);
    await speaker.speak({ text: 'Vier', rate: 1, voice: 'A', mode: 'gemini' });
    await new Promise((r) => setTimeout(r, 0));
    expect(h.deps.fetchRemote).toHaveBeenCalledTimes(2);
  });

  it('auth error starts a longer cooldown', async () => {
    const err = Object.assign(new Error('bad key'), { status: 401 });
    const h = makeDeps({ fetchRemote: vi.fn(async () => Promise.reject(err)) });
    const speaker = createSpeaker(h.deps);
    await speaker.speak({ text: 'Een', rate: 1, voice: 'A', mode: 'gemini' });
    await new Promise((r) => setTimeout(r, 0));
    h.advance(QUOTA_COOLDOWN_MS + 1);
    expect(speaker.isGeminiCoolingDown()).toBe(true);
    h.advance(AUTH_COOLDOWN_MS);
    expect(speaker.isGeminiCoolingDown()).toBe(false);
  });

  it('timeout does not try the fallback model and falls back to the device voice', async () => {
    const err = Object.assign(new Error('timeout'), { name: 'AbortError' });
    const h = makeDeps({ fetchRemote: vi.fn(async () => Promise.reject(err)) });
    const speaker = createSpeaker(h.deps);
    await speaker.speak({ text: 'Lang verhaal', rate: 1, voice: 'A', mode: 'gemini' });
    await new Promise((r) => setTimeout(r, 0));
    expect(h.deps.fetchRemote).toHaveBeenCalledTimes(1);
    expect(speaker.metrics.timeouts).toBe(1);
    expect(speaker.metrics.lastPath).toBe('local');
  });

  it('without a Gemini key: device voice only, no remote call', async () => {
    const h = makeDeps({ getGeminiKey: () => '' });
    const speaker = createSpeaker(h.deps);
    await speaker.speak({ text: 'Offline', rate: 1, voice: 'A', mode: 'gemini' });
    speaker.prefetch('Offline twee', 'A');
    await new Promise((r) => setTimeout(r, 0));
    expect(h.deps.fetchRemote).not.toHaveBeenCalled();
    expect(speaker.metrics.lastPath).toBe('local');
  });

  it('no device voice: waits for remote audio and plays the clip', async () => {
    const h = makeDeps({
      playLocal: vi.fn(async () => false),
    });
    const speaker = createSpeaker(h.deps);
    await speaker.speak({ text: 'Alleen remote', rate: 1, voice: 'A', mode: 'auto' });
    expect(speaker.metrics.lastPath).toBe('remote');
    expect(h.order).toEqual(['fetch:Alleen remote', 'playClip:Alleen remote']);
  });

  it('no device voice and remote fails: falls back to silent timing, never hangs', async () => {
    const err = Object.assign(new Error('offline'), { message: 'Failed to fetch' });
    const h = makeDeps({
      playLocal: vi.fn(async () => false),
      fetchRemote: vi.fn(async () => Promise.reject(err)),
    });
    const speaker = createSpeaker(h.deps);
    await speaker.speak({ text: 'Stil', rate: 1, voice: 'A', mode: 'auto' });
    expect(speaker.metrics.lastPath).toBe('simulated');
    expect(h.deps.simulate).toHaveBeenCalledTimes(1);
  });

  it('rapid repeated taps: the newest tap plays, the older one is stopped', async () => {
    const stops: string[] = [];
    const firstOuterStart = vi.fn();
    let releaseFirst!: () => void;
    const h = makeDeps({
      playLocal: vi.fn(async (text: string, _rate, handlers, isCurrent) => {
        if (text === 'Eerste') {
          await new Promise<void>((r) => (releaseFirst = r));
          handlers.onStart?.();
          return isCurrent();
        }
        handlers.onStart?.();
        return true;
      }),
      stopPlayback: vi.fn(() => stops.push('stop')),
    });
    const speaker = createSpeaker(h.deps);
    const first = speaker.speak({ text: 'Eerste', rate: 1, voice: 'A', mode: 'auto', handlers: { onStart: firstOuterStart } });
    await new Promise((r) => setTimeout(r, 0));
    const second = speaker.speak({ text: 'Tweede', rate: 1, voice: 'A', mode: 'auto' });
    await second;
    releaseFirst();
    await first;
    expect(stops.length).toBeGreaterThanOrEqual(1);
    // The cancelled first request must not report start to its caller.
    expect(firstOuterStart).not.toHaveBeenCalled();
    expect(speaker.metrics.lastPath).toBe('local');
  });

  it('normalizes whitespace for the cache key', async () => {
    const h = makeDeps();
    const speaker = createSpeaker(h.deps);
    await speaker.speak({ text: '  Goed  emorgen ', rate: 1, voice: 'A', mode: 'gemini' });
    await new Promise((r) => setTimeout(r, 0));
    h.order.length = 0;
    await speaker.speak({ text: 'Goed emorgen', rate: 1, voice: 'A', mode: 'gemini' });
    expect(h.order).toEqual(['playClip:Goed emorgen']);
  });
});
