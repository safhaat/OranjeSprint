import Dexie, { type Table } from 'dexie';
import type {
  AudioRow,
  DayRow,
  ErrorRow,
  FSRSCardRow,
  Lemma,
  LessonCacheRow,
  PhraseRow,
} from '../types';

class OranjeDB extends Dexie {
  days!: Table<DayRow, number>;
  lemmas!: Table<Lemma, string>;
  fsrsCards!: Table<FSRSCardRow, string>;
  lessonsCache!: Table<LessonCacheRow, string>;
  audioBlobs!: Table<AudioRow, string>;
  phraseLog!: Table<PhraseRow, number>;
  errorJournal!: Table<ErrorRow, number>;

  constructor() {
    super('oranjesprint-db');
    this.version(1).stores({
      days: 'day, completed',
      lemmas: 'id, day, pos, isCognate, article',
      fsrsCards: 'id, lemmaId, due, state, introducedDay, kind',
      lessonsCache: 'id, day, createdAt',
      audioBlobs: 'key, createdAt',
      phraseLog: '++id, createdAt, source',
      errorJournal: '++id, createdAt, tag, resolved',
    });
  }
}

export const db = new OranjeDB();

export async function resetDatabase(): Promise<void> {
  await Promise.all([
    db.days.clear(),
    db.lemmas.clear(),
    db.fsrsCards.clear(),
    db.lessonsCache.clear(),
    db.audioBlobs.clear(),
    db.phraseLog.clear(),
    db.errorJournal.clear(),
  ]);
}
