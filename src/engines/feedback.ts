// Procedural Web Audio SFX engine (zero binary assets) + vibration + confetti.
import confetti from 'canvas-confetti';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = true;

type Ctx = AudioContext;

const CONFETTI_COLORS = ['#58CC02', '#FF9600', '#1CB0F6', '#CE82FF', '#FFD900'];

function getCtx(): Ctx | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!ctx) {
      const AC: typeof AudioContext | undefined =
        window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.85;
      // A compressor keeps layered chimes clean instead of clipping.
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.knee.value = 20;
      comp.ratio.value = 6;
      comp.attack.value = 0.004;
      comp.release.value = 0.2;
      master.connect(comp);
      comp.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined);
    return ctx;
  } catch {
    return null;
  }
}

function vibrate(pattern: number | number[]): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    /* vibration not supported */
  }
}

interface ToneOpts {
  freq: number;
  start?: number;
  duration?: number;
  type?: OscillatorType;
  gain?: number;
  slideTo?: number;
  attack?: number;
}

function tone(c: Ctx, opts: ToneOpts): void {
  const t0 = c.currentTime + (opts.start ?? 0);
  const dur = opts.duration ?? 0.12;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = opts.type ?? 'sine';
  osc.frequency.setValueAtTime(opts.freq, t0);
  if (opts.slideTo) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, opts.slideTo), t0 + dur);
  }
  const peak = opts.gain ?? 0.16;
  const attack = opts.attack ?? 0.008;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(master ?? c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(c: Ctx, duration = 0.08, gain = 0.05, cutoff = 1800): void {
  const bufferSize = Math.floor(c.sampleRate * duration);
  const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  const src = c.createBufferSource();
  src.buffer = buffer;
  const g = c.createGain();
  g.gain.value = gain;
  const filter = c.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.value = cutoff;
  src.connect(filter);
  filter.connect(g);
  g.connect(master ?? c.destination);
  src.start();
}

/** C major pentatonic-ish ladder for pleasant pitch scaling */
const SCALE_STEPS = [0, 2, 4, 7, 9];

function comboFreq(base: number, combo: number): number {
  const idx = Math.min(Math.max(combo - 1, 0), 12);
  const octave = Math.floor(idx / SCALE_STEPS.length);
  const step = SCALE_STEPS[idx % SCALE_STEPS.length];
  const semis = step + octave * 12;
  return base * Math.pow(2, semis / 12);
}

function reducedMotion(): boolean {
  try {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  } catch {
    return false;
  }
}

export const feedback = {
  setEnabled(v: boolean) {
    enabled = v;
  },
  isEnabled() {
    return enabled;
  },
  /** Call on first user gesture to unlock mobile audio */
  unlock() {
    getCtx();
  },
  tap() {
    if (!enabled) return;
    const c = getCtx();
    if (c) {
      tone(c, { freq: 560, duration: 0.045, type: 'triangle', gain: 0.11 });
      noise(c, 0.03, 0.015, 1800);
    }
    vibrate(12);
  },
  snap() {
    if (!enabled) return;
    const c = getCtx();
    if (c) {
      tone(c, { freq: 720, duration: 0.05, type: 'triangle', gain: 0.13 });
      tone(c, { freq: 980, start: 0.035, duration: 0.07, type: 'sine', gain: 0.1 });
    }
    vibrate(15);
  },
  select() {
    if (!enabled) return;
    const c = getCtx();
    if (c) tone(c, { freq: 440, duration: 0.05, type: 'sine', gain: 0.09 });
    vibrate(8);
  },
  /** Short woodblock tick for countdowns and the last seconds of a timed game. */
  tick() {
    if (!enabled) return;
    const c = getCtx();
    if (c) {
      tone(c, { freq: 760, duration: 0.05, type: 'triangle', gain: 0.13 });
      tone(c, { freq: 1520, duration: 0.035, type: 'sine', gain: 0.06 });
    }
    vibrate(8);
  },
  /** Rising "go!" cue after a countdown. */
  go() {
    if (!enabled) return;
    const c = getCtx();
    if (c) {
      tone(c, { freq: 880, duration: 0.11, type: 'triangle', gain: 0.17 });
      tone(c, { freq: 1318.5, start: 0.09, duration: 0.28, type: 'sine', gain: 0.15 });
    }
    vibrate([10, 20, 25]);
  },
  /** Airy transition sound for tab and screen changes. */
  whoosh() {
    if (!enabled) return;
    const c = getCtx();
    if (!c) return;
    try {
      const t0 = c.currentTime;
      const len = 0.22;
      const bufferSize = Math.floor(c.sampleRate * len);
      const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
      const src = c.createBufferSource();
      src.buffer = buffer;
      const filter = c.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 1.2;
      filter.frequency.setValueAtTime(600, t0);
      filter.frequency.exponentialRampToValueAtTime(3200, t0 + len);
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.07, t0 + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
      src.connect(filter);
      filter.connect(g);
      g.connect(master ?? c.destination);
      src.start(t0);
    } catch {
      /* ignore */
    }
  },
  /** Bright arpeggio when the combo reaches a new tier. */
  comboUp(combo = 3) {
    if (!enabled) return;
    const c = getCtx();
    if (c) {
      const base = 659.25;
      [0, 4, 7, 12].forEach((semis, i) => {
        tone(c, { freq: base * Math.pow(2, semis / 12), start: i * 0.055, duration: 0.22, type: 'triangle', gain: 0.12 });
      });
      noise(c, 0.16, 0.028, 3800);
    }
    if (combo >= 10) vibrate([15, 25, 15, 25, 40]);
    else vibrate([12, 20, 20]);
  },
  /** Light coin ping for XP. */
  coin() {
    if (!enabled) return;
    const c = getCtx();
    if (c) {
      tone(c, { freq: 1174.66, duration: 0.06, type: 'square', gain: 0.045 });
      tone(c, { freq: 1567.98, start: 0.055, duration: 0.14, type: 'triangle', gain: 0.1 });
    }
    vibrate(8);
  },
  /** Soft falling tone for "again" or "not yet" without the error thud. */
  again() {
    if (!enabled) return;
    const c = getCtx();
    if (c) tone(c, { freq: 392, slideTo: 293.66, duration: 0.22, type: 'sine', gain: 0.14 });
    vibrate(12);
  },
  /** Warm three-note chime for streaks and saved progress. */
  streak() {
    if (!enabled) return;
    const c = getCtx();
    if (c) {
      [523.25, 659.25, 783.99].forEach((f, i) => tone(c, { freq: f, start: i * 0.07, duration: 0.2, type: 'sine', gain: 0.11 }));
    }
    vibrate([10, 20, 10]);
  },
  correct(combo = 1) {
    if (!enabled) return;
    const c = getCtx();
    if (c) {
      const base = 523.25; // C5, pitched upward by combo
      const f1 = comboFreq(base, combo);
      const f2 = comboFreq(base * 1.25, combo);
      tone(c, { freq: f1, duration: 0.11, type: 'triangle', gain: 0.17 });
      tone(c, { freq: f2, start: 0.07, duration: 0.18, type: 'sine', gain: 0.15 });
      if (combo >= 3) {
        tone(c, { freq: comboFreq(base * 1.5, combo), start: 0.14, duration: 0.22, type: 'sine', gain: 0.11 });
      }
      if (combo >= 5) {
        tone(c, { freq: comboFreq(base * 2, combo), start: 0.21, duration: 0.24, type: 'triangle', gain: 0.08 });
        noise(c, 0.12, 0.03, 3500);
      }
    }
    if (combo >= 5) vibrate([12, 25, 12, 25, 24]);
    else if (combo >= 3) vibrate([12, 20, 12]);
    else vibrate(15);
  },
  wrong() {
    if (!enabled) return;
    const c = getCtx();
    if (c) {
      // Clear two-note "not quite" drop: first note, then a lower falling note, with a soft thud underneath.
      // Note 1: short muted buzz (E4 falling to B3).
      tone(c, { freq: 329.63, slideTo: 246.94, duration: 0.15, type: 'triangle', gain: 0.17 });
      tone(c, { freq: 329.63, slideTo: 246.94, duration: 0.13, type: 'square', gain: 0.035 });
      // Note 2: lower falling tone (B3 to E3) with a sine body for warmth.
      tone(c, { freq: 246.94, slideTo: 164.81, duration: 0.3, type: 'triangle', gain: 0.18, start: 0.16 });
      tone(c, { freq: 246.94, slideTo: 164.81, duration: 0.28, type: 'sine', gain: 0.1, start: 0.16 });
      // Low thud underneath so it feels tactile, not harsh.
      tone(c, { freq: 120, slideTo: 78, duration: 0.24, type: 'sine', gain: 0.16, start: 0.03 });
      noise(c, 0.04, 0.012, 1500);
    }
    vibrate([35, 45, 35]);
  },
  victory() {
    if (!enabled) return;
    const c = getCtx();
    if (c) {
      const seq = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568];
      seq.forEach((f, i) => {
        const t = i * 0.095;
        tone(c, { freq: f, start: t, duration: i === seq.length - 1 ? 0.55 : 0.2, type: 'triangle', gain: 0.16 });
        tone(c, { freq: f / 2, start: t, duration: 0.24, type: 'sine', gain: 0.07 });
        if (i >= 3) tone(c, { freq: f * 2, start: t + 0.02, duration: 0.18, type: 'sine', gain: 0.04 });
      });
      [1046.5, 1318.5, 1568].forEach((f) => tone(c, { freq: f, start: 0.62, duration: 0.7, type: 'sine', gain: 0.055 }));
      noise(c, 0.3, 0.026, 4800);
    }
    vibrate([20, 40, 20, 40, 60]);
  },
  /** Golden chest / milestone fanfare: lock click then a rising sparkle run. */
  chest() {
    if (!enabled) return;
    const c = getCtx();
    if (c) {
      tone(c, { freq: 220, slideTo: 170, duration: 0.07, type: 'triangle', gain: 0.2 });
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568, 2093];
      notes.forEach((f, i) => {
        const t = 0.1 + i * 0.055;
        tone(c, { freq: f, start: t, duration: 0.3, type: 'triangle', gain: 0.11 });
        tone(c, { freq: f * 2, start: t + 0.01, duration: 0.2, type: 'sine', gain: 0.04 });
      });
      noise(c, 0.34, 0.03, 5200);
    }
    vibrate([18, 30, 18, 30, 50]);
  },
  levelUp() {
    if (!enabled) return;
    const c = getCtx();
    if (c) {
      [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) =>
        tone(c, { freq: f, start: i * 0.075, duration: 0.18, type: 'sine', gain: 0.14 }),
      );
      noise(c, 0.14, 0.02, 4200);
    }
    vibrate([15, 25, 15]);
  },
};

export function fireConfetti(originY = 0.65): void {
  if (reducedMotion()) return;
  try {
    confetti({
      particleCount: 90,
      spread: 75,
      origin: { y: originY },
      colors: CONFETTI_COLORS,
      shapes: ['circle', 'square', 'star'],
      disableForReducedMotion: true,
    });
    setTimeout(() => {
      confetti({ particleCount: 50, angle: 60, spread: 55, origin: { x: 0, y: originY }, colors: CONFETTI_COLORS, disableForReducedMotion: true });
      confetti({ particleCount: 50, angle: 120, spread: 55, origin: { x: 1, y: originY }, colors: CONFETTI_COLORS, disableForReducedMotion: true });
    }, 220);
  } catch {
    /* confetti unavailable */
  }
}

/** Small centred burst for combo tiers inside a session. */
export function burstConfetti(originY = 0.35, particleCount = 36): void {
  if (reducedMotion()) return;
  try {
    confetti({
      particleCount,
      spread: 70,
      startVelocity: 26,
      gravity: 0.9,
      scalar: 0.8,
      ticks: 140,
      origin: { y: originY },
      colors: CONFETTI_COLORS,
      disableForReducedMotion: true,
    });
  } catch {
    /* confetti unavailable */
  }
}

export function celebrateVictory(): void {
  feedback.victory();
  fireConfetti(0.6);
  setTimeout(() => fireConfetti(0.4), 550);
  setTimeout(() => fireConfetti(0.7), 1050);
}

/** Milestone day or chest reward celebration. */
export function celebrateChest(): void {
  feedback.chest();
  fireConfetti(0.55);
  setTimeout(() => fireConfetti(0.35), 450);
  setTimeout(() => fireConfetti(0.65), 900);
}
