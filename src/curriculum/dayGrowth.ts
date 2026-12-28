// Growth index: one entry per day, keyed by curriculum day.
import type { DayGrowth } from './dayGrowth1';
import { GROWTH_1 } from './dayGrowth1';
import { GROWTH_2 } from './dayGrowth2';
import { GROWTH_3 } from './dayGrowth3';
import { GROWTH_4 } from './dayGrowth4';
import { GROWTH_5 } from './dayGrowth5';

export type { DayGrowth };
export const DAY_GROWTH: Record<number, DayGrowth> = { ...GROWTH_1, ...GROWTH_2, ...GROWTH_3, ...GROWTH_4, ...GROWTH_5 };
