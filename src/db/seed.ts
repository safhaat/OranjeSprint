import { DAYS } from '../curriculum/curriculum90';
import { buildOfflineLesson } from '../curriculum/fallbackLessons';
import { fixedLessonId } from '../ai/providers';
import { LEMMA_BY_ID, LEMMAS } from '../curriculum/seedLemmas';
import { db } from './dexie';

let seeding: Promise<void> | null = null;

/** Seed lemmas, 90 day rows and all 90 preloaded fixed lessons. Safe to call on every boot. */
export function seedDatabase(): Promise<void> {
  if (!seeding) {
    seeding = (async () => {
      await db.transaction('rw', db.lemmas, db.days, db.lessonsCache, db.fsrsCards, async () => {
        const lemmaRows = await db.lemmas.toArray();
        // Re-seed when the bank changed shape or the stored Egyptian Arabic glosses are stale
        // (older builds shipped English phonetics in the Arabic field).
        const staleArabic = lemmaRows.some((l) => LEMMA_BY_ID[l.id] && LEMMA_BY_ID[l.id].ar !== l.ar);
        if (lemmaRows.length !== LEMMAS.length || staleArabic) {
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

        // Refresh word cards so every card carries the current Egyptian Arabic gloss, phonetic hint and hook.
        const cardFixes = (await db.fsrsCards.toArray())
          .map((c) => {
            const lemma = c.lemmaId ? LEMMA_BY_ID[c.lemmaId] : undefined;
            if (lemma) {
              if (c.ar === lemma.ar && (c as { pron?: string }).pron === lemma.pron) return null;
              return { ...c, ar: lemma.ar, pron: lemma.pron };
            }
            // Error cards keep their tag as the hint; phrase cards keep their English back.
            if (c.kind === 'error' && !c.ar) return { ...c, ar: `Common mistake: ${c.errorTag ?? 'grammar'}` };
            return null;
          })
          .filter((c): c is NonNullable<typeof c> => c !== null);
        if (cardFixes.length) await db.fsrsCards.bulkPut(cardFixes);

        // Lessons are fixed for all 90 days. Remove old cached AI/offline lessons and preload the fixed lessons.
        const cachedLessons = await db.lessonsCache.toArray();
        const fixedIds = new Set(DAYS.map((d) => fixedLessonId(d.day)));
        const staleLessons = cachedLessons.filter((r) => !fixedIds.has(r.id));
        if (staleLessons.length) await db.lessonsCache.bulkDelete(staleLessons.map((r) => r.id));
        const haveIds = new Set(cachedLessons.filter((r) => fixedIds.has(r.id)).map((r) => r.id));
        const fixedLessons = DAYS.filter((d) => !haveIds.has(fixedLessonId(d.day))).map((d) => ({
          id: fixedLessonId(d.day),
          day: d.day,
          lesson: buildOfflineLesson(d),
          source: 'preloaded' as const,
          createdAt: Date.now(),
        }));
        if (fixedLessons.length) await db.lessonsCache.bulkPut(fixedLessons);
      });
    })().catch((e) => {
      seeding = null;
      throw e;
    });
  }
  return seeding;
}
