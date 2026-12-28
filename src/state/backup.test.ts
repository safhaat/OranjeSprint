// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { db } from '../db/dexie';
import { buildBackup, importBackup } from './backup';

describe('progress backup', () => {
  beforeEach(async () => {
    await db.days.clear();
    await db.fsrsCards.clear();
    await db.phraseLog.clear();
    await db.errorJournal.clear();
  });

  it('exports progress and never exports provider keys', async () => {
    localStorage.setItem('oranje.key.gemini.v1', 'AIzaSECRETVALUE1234567890');
    localStorage.setItem('oranje.key.groq.v1', 'gsk_SECRETVALUE1234567890');
    await db.days.put({ day: 3, completed: true, stage: 5, xp: 50 });
    const backup = await buildBackup();
    const raw = JSON.stringify(backup);
    expect(backup.app).toBe('OranjeSprint');
    expect(backup.days).toHaveLength(1);
    expect(raw).not.toContain('AIzaSECRET');
    expect(raw).not.toContain('gsk_SECRET');
    expect(raw.toLowerCase()).not.toContain('geminiKey');
    expect(raw.toLowerCase()).not.toContain('groqKey');
  });

  it('imports a backup and replaces old progress', async () => {
    await db.days.put({ day: 1, completed: true, stage: 5, xp: 10 });
    const backup = await buildBackup();
    await db.days.clear();
    await db.days.put({ day: 40, completed: true, stage: 5, xp: 5 });
    const result = await importBackup(JSON.stringify(backup));
    expect(result.days).toBe(1);
    const days = await db.days.toArray();
    expect(days.map((d) => d.day)).toEqual([1]);
  });

  it('rejects files that are not OranjeSprint backups', async () => {
    await expect(importBackup('not json')).rejects.toThrow(/not valid JSON/);
    await expect(importBackup('{"app":"Other","version":1}')).rejects.toThrow(/not an OranjeSprint backup/);
    await expect(importBackup('{"app":"OranjeSprint","version":99}')).rejects.toThrow(/not supported/);
  });
});
