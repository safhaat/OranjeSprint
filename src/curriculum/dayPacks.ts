// Unique reading and listening texts for every day 6-90.
// The content lives in JSON files, one per curriculum phase, so each file stays small and
// can be checked by tests without TypeScript parsing.
import type { ReadingBlock, ListeningBlock } from '../types';
import phase1 from './data/dayPacksPhase1.json';
import phase2 from './data/dayPacksPhase2.json';
import phase3 from './data/dayPacksPhase3.json';
import phase4 from './data/dayPacksPhase4.json';

// day 87 listening gets one extra exchange so the exam dialogue reaches full length
export interface DayPack {
  reading: ReadingBlock;
  listening: ListeningBlock;
}

const RAW: Record<string, DayPack> = {
  ...(phase1 as unknown as Record<string, DayPack>),
  ...(phase2 as unknown as Record<string, DayPack>),
  ...(phase3 as unknown as Record<string, DayPack>),
  ...(phase4 as unknown as Record<string, DayPack>),
};

export const DAY_PACKS: Record<number, DayPack> = Object.fromEntries(
  Object.entries(RAW).map(([day, pack]) => [Number(day), pack]),
);
