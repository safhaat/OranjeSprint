// Sentence cards for FSRS Blitz: every card has a real English translation on the back.
import type { LessonAst } from '../types';

export interface PhrasePair {
  front: string;
  back: string;
}

/** Dutch sentence → English translation pairs taken from shadowing, translation answers and recall samples. */
export function phraseTranslations(lesson: LessonAst): PhrasePair[] {
  const out: PhrasePair[] = [];
  const seen = new Set<string>();
  const push = (front: string, back: string) => {
    const f = front.trim();
    const b = back.trim();
    if (!f || !b || f.toLowerCase() === b.toLowerCase()) return;
    const key = f.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ front: f, back: b });
  };
  lesson.speaking.shadowing.forEach((s) => push(s.text, s.translation));
  lesson.writing.translations.forEach((t) => push(t.answer, t.promptEn));
  lesson.speaking.recall.forEach((r) => push(r.sampleAnswer, r.scenarioEn));
  return out;
}
