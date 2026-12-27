// Pre-authored, fully offline AST lessons for Days 1-5 (see ./days/day1.ts ... day5.ts).
import type { LessonAst } from '../types';
import type { LessonDraft } from './kitTypes';
import { bossForDay } from './kits';
import { DAY_1_LESSON } from './days/day1';
import { DAY_2_LESSON } from './days/day2';
import { DAY_3_LESSON } from './days/day3';
import { DAY_4_LESSON } from './days/day4';
import { DAY_5_LESSON } from './days/day5';

export type { LessonDraft };

/** Authored lessons share the phase-1 boss for the speaking stage. */
function withBoss(l: LessonDraft): LessonAst {
  return { ...l, speaking: { ...l.speaking, boss: bossForDay(l.day) } };
}

export const AUTHORED_LESSONS: Record<number, LessonAst> = {
  1: withBoss(DAY_1_LESSON),
  2: withBoss(DAY_2_LESSON),
  3: withBoss(DAY_3_LESSON),
  4: withBoss(DAY_4_LESSON),
  5: withBoss(DAY_5_LESSON),
};
