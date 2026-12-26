import { AUTHORED_LESSONS } from '../curriculum/authoredLessons';
import { DAYS, LEMMAS } from '../curriculum/curriculum90';
import { db } from './dexie';

let seeding: Promise<void> | null = null;

/** Seed lemmas, 90 day rows and preloaded Days 1-5 lessons. Safe to call on every boot. */
export function seedDatabase(): Promise<void> {
  if (!seeding) {
    seeding = (async () => {
      await db.transaction('rw', db.lemmas, db.days, db.lessonsCache, async () => {
        const lemmaCount = await db.lemmas.count();
        if (lemmaCount !== LEMMAS.length) {
          await db.lemmas.bulkPut(LEMMAS);
        }
        const existingDays = new Set((await db.days.toArray()).map((r) => r.day));
        const missing = DAYS.filter((d) => !existingDays.has(d.day)).map((d) => ({
          day: d.day,
          completed: false,
          stage: 0,
          xp: 0,
        }));
        if (missing.length) await db.days.bulkPut(missing);

        for (const day of [1, 2, 3, 4, 5]) {
          const id = `day:${day}`;
          const cached = await db.lessonsCache.get(id);
          if (!cached) {
            await db.lessonsCache.put({
              id,
              day,
              lesson: AUTHORED_LESSONS[day],
              source: 'preloaded',
              createdAt: Date.now(),
            });
          }
        }
      });
    })().catch((e) => {
      seeding = null;
      throw e;
    });
  }
  return seeding;
}
