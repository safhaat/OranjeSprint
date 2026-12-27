// Saves how far a learner got in a day's lesson, so closing the session and coming back resumes at the same stage.
export type SessionMode = 'full' | 'rescue';

const PREFIX = 'oranje.session.v1';

function keyOf(mode: SessionMode, day: number): string {
  return `${PREFIX}.${mode}.${day}`;
}

/** Stage to resume at (0 = start). Invalid or stale values fall back to 0. */
export function loadSessionStage(mode: SessionMode, day: number, stageCount: number): number {
  try {
    const raw = localStorage.getItem(keyOf(mode, day));
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { stageIdx?: number };
    const idx = Math.floor(Number(parsed.stageIdx));
    return Number.isFinite(idx) && idx > 0 && idx < stageCount ? idx : 0;
  } catch {
    return 0;
  }
}

/** Remember that the learner has finished the stage before `nextStageIdx`. */
export function saveSessionStage(mode: SessionMode, day: number, nextStageIdx: number): void {
  try {
    localStorage.setItem(keyOf(mode, day), JSON.stringify({ stageIdx: nextStageIdx, savedAt: Date.now() }));
  } catch {
    /* storage full or blocked: progress stays in memory */
  }
}

/** Remove saved progress for one mode of a day. */
export function clearSessionStage(mode: SessionMode, day: number): void {
  try {
    localStorage.removeItem(keyOf(mode, day));
  } catch {
    /* ignore */
  }
}

/** Remove saved progress for a day (both full and rescue sessions). */
export function clearSessionProgress(day: number): void {
  clearSessionStage('full', day);
  clearSessionStage('rescue', day);
}

export function hasSessionProgress(mode: SessionMode, day: number): boolean {
  try {
    const raw = localStorage.getItem(keyOf(mode, day));
    if (!raw) return false;
    const idx = Math.floor(Number((JSON.parse(raw) as { stageIdx?: number }).stageIdx));
    return Number.isFinite(idx) && idx > 0;
  } catch {
    return false;
  }
}
