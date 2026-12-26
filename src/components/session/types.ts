import type { ErrorInput } from '../../engines/fsrsEngine';

export interface SessionApi {
  combo: number;
  addXp: (n: number) => void;
  /** Shows the green feedback drawer, bumps combo + pitch-scaled chime, resolves when the learner taps DOORGAAN. */
  correct: (message?: string, xp?: number) => Promise<void>;
  /** Resets combo, plays the gentle thud, shows the coral drawer with the correction, resolves on BEGREPEN. */
  wrong: (opts: { title?: string; message?: string; correction: string }) => Promise<void>;
  /** Overall progress within the current stage (0..1). */
  setFraction: (f: number) => void;
  recordError: (e: ErrorInput) => Promise<void>;
}
