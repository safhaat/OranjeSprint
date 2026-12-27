// Deterministic offline lesson builder: authored Days 1-5 + kit-driven Days 6-90.
import type { DayPlan, LessonAst, SpeakingBlock } from '../types';
import { AUTHORED_LESSONS } from './authoredLessons';
import { bossForDay, KITS } from './kits';
import { MINIMAL_PAIRS } from './kitTypes';
import { DAY_EXTRAS } from './dayExtras';
import { LEMMAS } from './seedLemmas';

export const FALLBACK_LESSONS = AUTHORED_LESSONS;

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function sentencesOf(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 8);
}

/** Build a complete, deterministic AST lesson for any of the 90 days (no network needed). */
export function buildOfflineLesson(plan: DayPlan): LessonAst {
  if (AUTHORED_LESSONS[plan.day]) return clone(AUTHORED_LESSONS[plan.day]);
  const kit = KITS[plan.kit] ?? KITS.review;
  const base = clone(kit);
  const dayLemmas = LEMMAS.filter((l) => l.day === plan.day);
  const sentences = sentencesOf(base.reading.text);

  // Enrich reading vocab with the day's new lemmas so tap-to-peek always works.
  const vocab = [...base.reading.vocab];
  for (const l of dayLemmas.slice(0, 8)) {
    if (vocab.length >= 12) break;
    if (vocab.some((v) => v.nl.toLowerCase() === l.nl.toLowerCase())) continue;
    vocab.push({ nl: l.nl, en: l.en, ar: l.ar, article: l.article ?? null });
  }

  // Pad echo shadowing to 5 reps (warm-up ramp) using the translation answers.
  const shadowing: SpeakingBlock['shadowing'] = [...base.speaking.shadowing];
  for (const t of base.writing.translations) {
    if (shadowing.length >= 5) break;
    shadowing.push({ text: t.answer, translation: t.promptEn, focus: plan.grammarTags[0] });
  }
  for (const s of sentences) {
    if (shadowing.length >= 5) break;
    if (shadowing.some((x) => x.text === s)) continue;
    shadowing.push({ text: s, translation: 'Repeat with the same melody.', focus: plan.grammarTags[0] });
  }

  const recall = [...base.speaking.recall];
  if (recall.length < 2) {
    recall.push({
      scenarioEn: 'Introduce yourself in one sentence.',
      scenarioAr: 'Introduce yourself in one sentence.',
      cueNl: 'Ik ben ...',
      sampleAnswer: 'Ik ben Sam en ik leer Nederlands.',
      keywords: ['ik ben'],
    });
  }

  const boss = clone(bossForDay(plan.day));
  // Days 15/35/65/90 are boss milestones: keep phase boss but sharpen the first mission label.
  if (plan.isMilestone) {
    boss.setting = `${boss.setting} (Boss-dag ${plan.day}: laat zien wat je kunt!)`;
  }

  const minPairsStart = plan.day % 5;
  const minimalPairs = plan.day <= 45 ? MINIMAL_PAIRS.slice(minPairsStart, minPairsStart + 3) : [];
  // Day-specific concepts for days that teach more than the shared kit covers.
  const extras = (DAY_EXTRAS[plan.day] ?? []).map((x) => clone(x));

  return {
    day: plan.day,
    title: plan.title,
    grammarTags: plan.grammarTags,
    concepts: [
      ...base.concepts.map((c) => ({
        ...c,
        badge: c.badge || plan.grammarTags[0]?.toUpperCase() || 'GRAMMATICA',
      })),
      ...extras,
    ],
    reading: {
      ...base.reading,
      vocab,
    },
    listening: {
      ...base.listening,
      minimalPairs,
    },
    writing: base.writing,
    speaking: {
      shadowing,
      recall,
      boss,
    },
  };
}
