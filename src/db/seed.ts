import { AUTHORED_LESSONS } from '../curriculum/authoredLessons';
import { DAYS, LEMMAS } from '../curriculum/curriculum90';
import { LEMMA_BY_ID } from '../curriculum/seedLemmas';
import { hasArabic } from '../utils/text';
import { db } from './dexie';

let seeding: Promise<void> | null = null;

/** Seed lemmas, 90 day rows and preloaded Days 1-5 lessons. Safe to call on every boot. */
export function seedDatabase(): Promise<void> {
  if (!seeding) {
    seeding = (async () => {
      await db.transaction('rw', db.lemmas, db.days, db.lessonsCache, db.fsrsCards, async () => {
        const lemmaRows = await db.lemmas.toArray();
        // Re-seed when the version changed, hints are old (Arabic or machine-translated), or rows are missing.
        if (lemmaRows.length !== LEMMAS.length || lemmaRows[0]?.ar !== LEMMAS[0].ar || lemmaRows.some((l) => hasArabic(l.ar))) {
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

        // Old phrase cards had no English translation on the back: drop them so they regenerate.
        const genericBacks = new Set(['Read this sentence out loud.', 'Say this sentence out loud.', 'Repeat with the same melody.']);
        const stalePhrases = (await db.fsrsCards.toArray()).filter((c) => c.kind === 'phrase' && genericBacks.has(c.back));
        if (stalePhrases.length) await db.fsrsCards.bulkDelete(stalePhrases.map((c) => c.id));

        // Refresh word cards to the current pronunciation-only hints (and replace any old Arabic hints).
        const cardFixes = (await db.fsrsCards.toArray())
          .map((c) => {
            const fresh = c.lemmaId ? LEMMA_BY_ID[c.lemmaId]?.ar : undefined;
            if (fresh !== undefined && c.ar !== fresh) return { ...c, ar: fresh };
            if (hasArabic(c.ar)) {
              return { ...c, ar: c.lemmaId ? fresh ?? '' : c.kind === 'error' ? `Common mistake: ${c.errorTag ?? 'grammar'}` : '' };
            }
            return null;
          })
          .filter((c): c is NonNullable<typeof c> => c !== null);
        if (cardFixes.length) await db.fsrsCards.bulkPut(cardFixes);

        // Remove lessons cached before the hint rewrite (old ids and any lesson with Arabic).
        const cachedLessons = await db.lessonsCache.toArray();
        const staleLessons = cachedLessons.filter(
          (r) => r.id.startsWith('day:') || r.id.startsWith('v2:') || r.id.startsWith('v3:') || hasArabic(JSON.stringify(r.lesson)),
        );
        if (staleLessons.length) await db.lessonsCache.bulkDelete(staleLessons.map((r) => r.id));

        for (const day of [1, 2, 3, 4, 5]) {
          const id = `v4:day:${day}`;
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
