// Progress backup: export and import learning progress (days, FSRS cards, phrases, mistakes, stats).
// Provider keys live in a separate store (src/state/keys.ts) and are never part of a backup.
import { db } from '../db/dexie';
import type { DayRow, ErrorRow, FSRSCardRow, PhraseRow } from '../types';

export const BACKUP_APP = 'OranjeSprint';
export const BACKUP_VERSION = 1;
const STATS_KEY = 'oranje.stats.v1';

export interface ProgressBackup {
  app: typeof BACKUP_APP;
  version: typeof BACKUP_VERSION;
  exportedAt: number;
  stats: unknown;
  days: DayRow[];
  fsrsCards: FSRSCardRow[];
  phraseLog: PhraseRow[];
  errorJournal: ErrorRow[];
}

function readStats(): unknown {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    return raw ? (JSON.parse(raw) as unknown) : null;
  } catch {
    return null;
  }
}

/** Build a plain JSON object with progress data only. No keys, no audio blobs, no lesson cache. */
export async function buildBackup(): Promise<ProgressBackup> {
  const [days, fsrsCards, phraseLog, errorJournal] = await Promise.all([
    db.days.toArray(),
    db.fsrsCards.toArray(),
    db.phraseLog.toArray(),
    db.errorJournal.toArray(),
  ]);
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: Date.now(),
    stats: readStats(),
    days,
    fsrsCards,
    phraseLog,
    errorJournal,
  };
}

export interface ImportResult {
  days: number;
  cards: number;
  phrases: number;
  errors: number;
}

function requireArray(value: unknown, name: string): unknown[] {
  if (!Array.isArray(value)) throw new Error(`Backup is missing a valid "${name}" list.`);
  return value;
}

/**
 * Replace progress tables with the data in a backup file. Rejects malformed or
 * non-OranjeSprint files before it changes anything. Keys are never imported.
 */
export async function importBackup(raw: string): Promise<ImportResult> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw) as unknown;
  } catch {
    throw new Error('This file is not valid JSON.');
  }
  if (!parsed || typeof parsed !== 'object') throw new Error('This file is not an OranjeSprint backup.');
  const data = parsed as Partial<ProgressBackup>;
  if (data.app !== BACKUP_APP) throw new Error('This file is not an OranjeSprint backup.');
  if (data.version !== BACKUP_VERSION) throw new Error(`Backup version ${String(data.version)} is not supported.`);

  const days = requireArray(data.days, 'days') as DayRow[];
  const fsrsCards = requireArray(data.fsrsCards, 'fsrsCards') as FSRSCardRow[];
  const phraseLog = requireArray(data.phraseLog, 'phraseLog') as PhraseRow[];
  const errorJournal = requireArray(data.errorJournal, 'errorJournal') as ErrorRow[];
  for (const row of days) {
    if (typeof row?.day !== 'number') throw new Error('Backup has a day record without a day number.');
  }
  for (const row of fsrsCards) {
    if (typeof row?.id !== 'string') throw new Error('Backup has a card without an id.');
  }

  await db.transaction('rw', [db.days, db.fsrsCards, db.phraseLog, db.errorJournal], async () => {
    await Promise.all([db.days.clear(), db.fsrsCards.clear(), db.phraseLog.clear(), db.errorJournal.clear()]);
    if (days.length) await db.days.bulkPut(days);
    if (fsrsCards.length) await db.fsrsCards.bulkPut(fsrsCards);
    if (phraseLog.length) await db.phraseLog.bulkPut(phraseLog.map(({ id: _id, ...rest }) => rest));
    if (errorJournal.length) await db.errorJournal.bulkPut(errorJournal.map(({ id: _id, ...rest }) => rest));
  });

  if (data.stats && typeof data.stats === 'object') {
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify(data.stats));
    } catch {
      /* ignore blocked storage */
    }
  }

  return { days: days.length, cards: fsrsCards.length, phrases: phraseLog.length, errors: errorJournal.length };
}
