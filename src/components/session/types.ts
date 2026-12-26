import type { ErrorInput } from '../../engines/fsrsEngine';

export interface SessionApi {
  combo: number;
  addXp: (n: number) => void;
  /** Reset the combo after a self-rated "Again" or other non-wrong miss. */
  resetCombo: () => void;
  /** Shows the green feedback drawer, bumps combo + pitch-scaled chime, resolves when the learner taps CONTINUE. */
  correct: (message?: string, xp?: number) => Promise<void>;
  /** Resets combo, plays the gentle thud, shows the coral drawer with the correction, resolves on GOT IT. */
  wrong: (opts: { title?: string; message?: string; correction: string }) => Promise<void>;
  /** Overall progress within the current stage (0..1). */
  setFraction: (f: number) => void;
  recordError: (e: ErrorInput) => Promise<void>;
}
