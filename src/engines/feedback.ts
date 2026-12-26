// Procedural Web Audio SFX engine (zero binary assets) + vibration + confetti.
import confetti from 'canvas-confetti';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let enabled = true;

type Ctx = AudioContext;

function getCtx(): Ctx | null {
  if (typeof window === 'undefined') return null;
  try {
    if (!ctx) {
      const AC: typeof AudioContext | undefined =
        window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);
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

function noise(c: Ctx, duration = 0.08, gain = 0.05): void {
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
  filter.frequency.value = 1800;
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
      noise(c, 0.03, 0.015);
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
  correct(combo = 1) {
    if (!enabled) return;
    const c = getCtx();
    if (c) {
      const base = 523.25; // C5, pitched upward by combo
      const f1 = comboFreq(base, combo);
      const f2 = comboFreq(base * 1.25, combo);
      tone(c, { freq: f1, duration: 0.11, type: 'triangle', gain: 0.17 });
      tone(c, { freq: f2, start: 0.075, duration: 0.16, type: 'sine', gain: 0.15 });
      if (combo >= 3) {
        tone(c, { freq: comboFreq(base * 1.5, combo), start: 0.15, duration: 0.2, type: 'sine', gain: 0.11 });
      }
      if (combo >= 5) noise(c, 0.12, 0.03);
    }
    if (combo >= 5) vibrate([12, 25, 12, 25, 24]);
    else if (combo >= 3) vibrate([12, 20, 12]);
    else vibrate(15);
  },
  wrong() {
    if (!enabled) return;
    const c = getCtx();
    if (c) {
      // gentle error thud: low sine drop + muted body
      tone(c, { freq: 190, slideTo: 110, duration: 0.24, type: 'sine', gain: 0.22 });
      tone(c, { freq: 95, slideTo: 70, duration: 0.2, type: 'triangle', gain: 0.12, start: 0.02 });
      noise(c, 0.04, 0.012);
    }
    vibrate([28, 40, 28]);
  },
  victory() {
    if (!enabled) return;
    const c = getCtx();
    if (c) {
      const seq = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      seq.forEach((f, i) => {
        tone(c, { freq: f, start: i * 0.11, duration: i === seq.length - 1 ? 0.5 : 0.18, type: 'triangle', gain: 0.17 });
        tone(c, { freq: f / 2, start: i * 0.11, duration: 0.2, type: 'sine', gain: 0.08 });
      });
      tone(c, { freq: 1568, start: 0.56, duration: 0.6, type: 'sine', gain: 0.09 });
    }
    vibrate([20, 40, 20, 40, 60]);
  },
  levelUp() {
    if (!enabled) return;
    const c = getCtx();
    if (c) {
      [440, 554.37, 659.25, 880].forEach((f, i) => tone(c, { freq: f, start: i * 0.08, duration: 0.16, type: 'sine', gain: 0.14 }));
    }
    vibrate([15, 25, 15]);
  },
};

export function fireConfetti(originY = 0.65): void {
  try {
    const colors = ['#58CC02', '#FF9600', '#1CB0F6', '#CE82FF', '#FFD900'];
    confetti({ particleCount: 90, spread: 75, origin: { y: originY }, colors, disableForReducedMotion: true });
    setTimeout(() => {
      confetti({ particleCount: 50, angle: 60, spread: 55, origin: { x: 0, y: originY }, colors });
      confetti({ particleCount: 50, angle: 120, spread: 55, origin: { x: 1, y: originY }, colors });
    }, 220);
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
