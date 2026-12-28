import { describe, expect, it } from 'vitest';
import { DAYS, getDay } from './curriculum90';
import { buildOfflineLesson } from './fallbackLessons';
import { KITS } from './kits';
import { DAY_EXTRAS } from './dayExtras';
import { lookupWord } from './wordLookup';
import { phraseTranslations } from './phraseSources';

const norm = (s: string) => s.toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();

describe('curriculum Days 6-90 (offline kits + day extras)', () => {
  it('has exactly 90 days with a known kit', () => {
    expect(DAYS).toHaveLength(90);
    for (const d of DAYS) {
      expect(KITS[d.kit], `day ${d.day} kit ${d.kit}`).toBeTruthy();
    }
  });

  it('builds a complete lesson for every day', () => {
    for (let day = 1; day <= 90; day++) {
      const plan = getDay(day);
      const l = buildOfflineLesson(plan);
      expect(l.day, `day ${day}`).toBe(day);
      // Days 1-5 are authored lessons with their own Dutch titles; Days 6-90 use the plan title.
      if (day > 5) expect(l.title).toBe(plan.title);
      else expect(l.title.length).toBeGreaterThan(5);
      expect(l.concepts.length, `day ${day} concepts`).toBeGreaterThanOrEqual(2);
      expect(l.reading.text.length, `day ${day} reading`).toBeGreaterThan(80);
      expect(l.listening.script.length, `day ${day} listening`).toBeGreaterThanOrEqual(3);
      expect(l.writing.translations.length, `day ${day} writing`).toBeGreaterThanOrEqual(1);
      expect(l.speaking.shadowing.length, `day ${day} shadowing`).toBeGreaterThanOrEqual(3);
      expect(l.speaking.boss, `day ${day} boss`).toBeTruthy();
      for (const c of l.concepts) {
        expect(c.check, `day ${day} concept check`).toBeTruthy();
        if (c.check) expect(c.check.options.length, `day ${day} check options`).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('every concept check points at an existing option', () => {
    for (let day = 1; day <= 90; day++) {
      const l = buildOfflineLesson(getDay(day));
      for (const c of l.concepts) {
        const chk = c.check!;
        expect(chk.answerIndex, `day ${day}: ${chk.question}`).toBeGreaterThanOrEqual(0);
        expect(chk.answerIndex, `day ${day}: ${chk.question}`).toBeLessThan(chk.options.length);
      }
    }
  });

  it('gist answers come from the reading text', () => {
    for (let day = 1; day <= 90; day++) {
      const l = buildOfflineLesson(getDay(day));
      const text = norm(l.reading.text);
      const sentences = l.reading.gistQuestion.answer.split(/(?<=[.!?])\s+/).filter(Boolean);
      for (const s of sentences) {
        // Allow a leading ja/nee answer prefix before the quoted evidence.
        const clean = norm(s).replace(/^(ja|nee|jawel|nee hoor),?\s+/, '');
        expect(text, `day ${day}: ${s}`).toContain(clean);
      }
    }
  });

  it('cloze answers are in the option list', () => {
    for (let day = 1; day <= 90; day++) {
      const l = buildOfflineLesson(getDay(day));
      for (const chk of l.reading.checks) {
        expect(chk.options, `day ${day}: ${chk.before}`).toContain(chk.answer);
      }
    }
  });

  it('sentence surgery has the same tokens in the right order', () => {
    for (let day = 1; day <= 90; day++) {
      const s = buildOfflineLesson(getDay(day)).writing.surgery;
      expect([...s.brokenTokens].sort(), `day ${day}`).toEqual([...s.correctOrder].sort());
      expect(s.translation.length).toBeGreaterThan(5);
    }
  });

  it('speaking recall answers contain their keywords', () => {
    for (let day = 1; day <= 90; day++) {
      const sp = buildOfflineLesson(getDay(day)).speaking;
      for (const r of sp.recall) {
        const ans = norm(r.sampleAnswer);
        for (const k of (r.keywords ?? []).filter((k) => k !== '?')) {
          expect(ans, `day ${day}: ${r.sampleAnswer} missing ${k}`).toContain(norm(k));
        }
      }
    }
  });

  it('day 15 reviews phase 1 (present tense), not past tense', () => {
    const l = buildOfflineLesson(getDay(15));
    const all = JSON.stringify(l.concepts);
    expect(all).toContain('Present tense');
    expect(all).not.toContain('gekocht');
    expect(DAYS[14].kit).toBe('review_a1');
  });

  it('concept widgets and checks have no duplicate or empty rows', () => {
    for (let day = 1; day <= 90; day++) {
      const l = buildOfflineLesson(getDay(day));
      for (const c of l.concepts) {
        const w = c.visualWidget;
        if (w.type === 'contrast_card') {
          for (const r of w.rows) {
            expect(r.wrong.trim(), `day ${day} ${c.badge}`).not.toBe('');
            expect(r.right.trim(), `day ${day} ${c.badge}`).not.toBe('');
            expect(r.wrong, `day ${day} ${c.badge} has equal wrong/right`).not.toBe(r.right);
          }
        }
        if (c.check) {
          expect(new Set(c.check.options).size, `day ${day}: ${c.check.question}`).toBe(c.check.options.length);
        }
      }
    }
  });

  it('every day 6-90 has a day-specific focus concept', () => {
    for (let day = 6; day <= 90; day++) {
      expect(DAY_EXTRAS[day]?.length ?? 0, `day ${day} has no day-specific concept`).toBeGreaterThan(0);
      const l = buildOfflineLesson(getDay(day));
      expect(l.concepts.length, `day ${day} concepts`).toBeGreaterThanOrEqual(3);
    }
  });

  it('day-specific extras are added to the lessons they belong to', () => {
    expect(DAY_EXTRAS[49][0].ruleMicroText).toContain('gedaan worden');
    expect(buildOfflineLesson(getDay(49)).concepts.some((c) => c.badge === 'PASSIVE WITH MODALS')).toBe(true);
    expect(buildOfflineLesson(getDay(62)).concepts.some((c) => c.badge === 'HOUSING & RENTING')).toBe(true);
    expect(buildOfflineLesson(getDay(89)).concepts.some((c) => c.badge === 'WRITING EXAM')).toBe(true);
  });

  it('every tappable word in reading, listening and concept sentences has a translation', () => {
    for (let day = 1; day <= 90; day++) {
      const l = buildOfflineLesson(getDay(day));
      const vocab = l.reading.vocab;
      const texts: string[] = [
        l.reading.text,
        ...l.listening.script.map((x) => x.text),
        l.listening.gistQuestion.question,
        ...l.listening.gistQuestion.options,
        l.listening.dictation.audioText,
        ...l.reading.checks.flatMap((chk) => [chk.before, chk.after, ...chk.options]),
        ...l.reading.gistQuestion.question.split(/\s+/),
        ...l.writing.translations.flatMap((t) => [t.answer, ...(t.alt ?? [])]),
        ...l.speaking.shadowing.map((s) => s.text),
        ...l.speaking.recall.map((r) => r.sampleAnswer),
        ...l.speaking.boss.turns.map((t) => t.nl),
        l.speaking.boss.opening.nl,
        ...l.concepts.flatMap((c) => {
          const w = c.visualWidget as { tokens?: { text: string }[]; baseTokens?: { text: string }[] };
          return [...(w.tokens ?? []).map((t) => t.text), ...(w.baseTokens ?? []).map((t) => t.text)];
        }),
      ];
      for (const text of texts) {
        for (const word of text.split(/\s+/)) {
          const cw = word.toLowerCase().replace(/^[^a-zà-öø-ÿ0-9']+|[^a-zà-öø-ÿ0-9']+$/gi, '');
          if (!cw || /^\d/.test(cw)) continue;
          expect(lookupWord(word, vocab).en, `day ${day}: ${word}`).toBeTruthy();
        }
      }
    }
  });

  it('every Blitz phrase card has a real English translation', () => {
    for (let day = 1; day <= 90; day++) {
      const l = buildOfflineLesson(getDay(day));
      const pairs = phraseTranslations(l);
      expect(pairs.length, `day ${day} phrase cards`).toBeGreaterThanOrEqual(3);
      for (const p of pairs) {
        expect(p.front.toLowerCase(), `day ${day}: ${p.front}`).not.toBe(p.back.toLowerCase());
        expect(p.back, `day ${day}: ${p.front}`).not.toMatch(/Read this sentence out loud|Say this sentence out loud|Repeat with the same melody/i);
        expect(p.back, `day ${day}: ${p.front}`).not.toBe('');
      }
    }
  });

  it('has no known bad hints or typos left', () => {
    for (let day = 1; day <= 90; day++) {
      const raw = JSON.stringify(buildOfflineLesson(getDay(1 + day - 1)));
      expect(raw, `day ${day}`).not.toMatch(/ui = "ow"/i);
      expect(raw, `day ${day}`).not.toMatch(/eu = French "u"/i);
      expect(raw, `day ${day}`).not.toMatch(/\bhowel\b/i);
    }
    const seeds = JSON.stringify(DAYS);
    expect(seeds).not.toMatch(/ui like "ow"/i);
    expect(seeds).not.toMatch(/\bhowel\b/i);
  });
});
