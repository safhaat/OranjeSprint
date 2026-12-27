// Anti-Wall-of-Text Zod validator: enforces <= 180 chars prose and a visual widget per concept.
import { z } from 'zod';
import type { ConceptScreen, LessonAst, Token, VisualWidget, WritingGrade, RoleplayReply } from '../types';
import { hasArabic } from '../utils/text';

export const MAX_PROSE = 180;

/** Collapse whitespace, limit to at most 2 short sentences and <= 180 characters. */
export function clampProse(input: string, max = MAX_PROSE): string {
  let s = String(input ?? '')
    .replace(/\s+/g, ' ')
    .trim();
  if (s.length <= max) return s;
  // try to cut at the second sentence boundary
  const sentences = s.match(/[^.!?]+[.!?]+["'”’)]?/g);
  if (sentences && sentences.length > 1) {
    const two = (sentences[0] + sentences[1]).trim();
    if (two.length <= max) return two;
    if (sentences[0].trim().length <= max) return sentences[0].trim();
  }
  // cut at last word boundary <= max-1 and add ellipsis
  const cut = s.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trim() + '…';
}

/** Truncate a string to a hard maximum (used for hints). */
function clampShort(input: string, max: number): string {
  const s = String(input ?? '').replace(/\s+/g, ' ').trim();
  return s.length <= max ? s : s.slice(0, max - 1).trim() + '…';
}

const tokenColor = z.enum(['blue', 'orange', 'emerald', 'purple', 'rose', 'teal', 'plain']);

const tokenSchema = z.object({
  id: z.coerce.string(),
  text: z.string().min(1),
  color: tokenColor.optional(),
  role: z.string().optional(),
  hint: z.string().optional(),
  en: z.string().optional(),
  ar: z.string().optional(),
  article: z.enum(['de', 'het']).nullable().optional(),
  locked: z.boolean().optional(),
  slot: z.coerce.number().optional(),
});

const arcSchema = z.object({ from: z.coerce.number(), to: z.coerce.number(), label: z.string().optional() });

export const swapWidgetSchema = z.object({
  type: z.literal('animated_swap_sentence'),
  baseTokens: z.array(tokenSchema).min(2),
  invertedOrder: z.array(z.coerce.string()).min(2),
  invertedLabel: z.string().optional(),
  baseLabel: z.string().optional(),
  audioBaseKey: z.string().optional(),
  audioInvertedKey: z.string().optional(),
});

export const contrastWidgetSchema = z.object({
  type: z.literal('contrast_card'),
  leftLabel: z.string().optional(),
  rightLabel: z.string().optional(),
  rows: z
    .array(z.object({ wrong: z.string(), right: z.string(), note: z.string().optional() }))
    .min(1),
});

export const formulaWidgetSchema = z.object({
  type: z.literal('formula_pills'),
  pills: z.array(z.object({ label: z.string(), color: tokenColor })).min(2),
  example: z.string(),
  exampleEn: z.string().optional(),
  note: z.string().optional(),
});

export const mouthWidgetSchema = z.object({
  type: z.literal('mouth_shape'),
  sound: z.enum(['ui', 'eu', 'uu', 'oe']),
  example: z.string(),
  tipAr: z.string().optional(),
  tipEn: z.string().optional(),
});

export const minimalPairsWidgetSchema = z.object({
  type: z.literal('minimal_pairs'),
  pairs: z.array(z.object({ a: z.string(), b: z.string(), enA: z.string(), enB: z.string() })).min(1),
});

export const tokenSentenceWidgetSchema = z.object({
  type: z.literal('token_sentence'),
  tokens: z.array(tokenSchema).min(2),
  arcs: z.array(arcSchema).optional(),
  translation: z.string().optional(),
});

export const widgetSchema = z.discriminatedUnion('type', [
  swapWidgetSchema,
  contrastWidgetSchema,
  formulaWidgetSchema,
  mouthWidgetSchema,
  minimalPairsWidgetSchema,
  tokenSentenceWidgetSchema,
]);

const checkSchema = z.object({
  question: z.string(),
  options: z.array(z.string()).min(2),
  answerIndex: z.coerce.number(),
  explanation: z.string().optional(),
});

export const conceptScreenSchema = z.object({
  screenType: z.literal('visual_concept_card').default('visual_concept_card'),
  badge: z.string(),
  headline: z.string(),
  ruleMicroText: z.string(),
  ruleEnHint: z.string().optional(),
  ruleArHint: z.string().optional(),
  visualWidget: widgetSchema,
  check: checkSchema.optional(),
});

export const readingSchema = z.object({
  title: z.string(),
  text: z.string(),
  vocab: z.array(z.object({ nl: z.string(), en: z.string(), ar: z.string().optional(), article: z.enum(['de', 'het']).nullable().optional() })).default([]),
  gistQuestion: z.object({ question: z.string(), answer: z.string() }),
  checks: z
    .array(z.object({ before: z.string(), after: z.string(), options: z.array(z.string()).min(2), answer: z.string(), translation: z.string().optional() }))
    .default([]),
});

export const listeningSchema = z.object({
  title: z.string().default('Listening'),
  script: z.array(z.object({ speaker: z.enum(['A', 'B']), text: z.string(), translation: z.string().optional() })).min(2),
  gistQuestion: z.object({
    question: z.string(),
    options: z.array(z.string()).min(2),
    answerIndex: z.coerce.number(),
    translation: z.string().optional(),
  }),
  dictation: z.object({ audioText: z.string(), hint: z.string().default('Type what you hear.'), translation: z.string().optional() }),
  minimalPairs: z.array(z.object({ a: z.string(), b: z.string(), enA: z.string(), enB: z.string() })).default([]),
});

export const writingSchema = z.object({
  surgery: z.object({
    translation: z.string().default(''),
    brokenTokens: z.array(z.string()).min(2),
    correctOrder: z.array(z.string()).min(2),
    hint: z.string().default('Put the words in the right order.'),
  }),
  translations: z
    .array(z.object({ promptEn: z.string(), promptAr: z.string().default(''), answer: z.string(), alt: z.array(z.string()).optional() }))
    .min(1),
  freeWrite: z.object({
    promptEn: z.string(),
    promptAr: z.string().default(''),
    minSentences: z.coerce.number().default(2),
    sample: z.string().default(''),
  }),
});

export const speakingSchema = z.object({
  shadowing: z.array(z.object({ text: z.string(), translation: z.string().default(''), focus: z.string().optional() })).min(1),
  recall: z
    .array(z.object({ scenarioEn: z.string(), scenarioAr: z.string().default(''), cueNl: z.string(), sampleAnswer: z.string(), keywords: z.array(z.string()).optional() }))
    .min(1),
  boss: z.object({
    persona: z.string(),
    personaEn: z.string().default(''),
    setting: z.string().default(''),
    mission: z.array(z.object({ label: z.string(), keywords: z.array(z.string()).min(1) })).min(1),
    opening: z.object({ nl: z.string(), en: z.string().default('') }),
    turns: z.array(z.object({ nl: z.string(), en: z.string().default('') })).default([]),
  }),
});

export const lessonAstSchema = z.object({
  day: z.coerce.number(),
  title: z.string(),
  grammarTags: z.array(z.string()).default([]),
  concepts: z.array(conceptScreenSchema).min(2).max(7),
  reading: readingSchema,
  listening: listeningSchema,
  writing: writingSchema,
  speaking: speakingSchema,
});

export const writingGradeSchema = z.object({
  corrected: z.string(),
  diff: z
    .array(z.object({ type: z.enum(['same', 'del', 'ins']), text: z.string(), tag: z.string().optional() }))
    .default([]),
  feedback: z.string().default('Good try!'),
  errorTags: z.array(z.string()).default([]),
  translation: z.string().optional(),
});

export const roleplayReplySchema = z.object({
  reply: z.string(),
  translation: z.string().default(''),
  tipAr: z.string().optional(),
  tipEn: z.string().optional(),
  missionDone: z.array(z.boolean()).optional(),
});

export type WritingGradeDraft = z.infer<typeof writingGradeSchema>;
export type RoleplayReplyDraft = z.infer<typeof roleplayReplySchema>;

/** Parse loose JSON (strips code fences and finds the outer object). */
export function parseJsonLoose(text: string): unknown {
  let s = String(text ?? '').trim();
  s = s.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '');
  try {
    return JSON.parse(s);
  } catch {
    const start = s.indexOf('{');
    const end = s.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(s.slice(start, end + 1));
    }
    throw new Error('AI reply was not valid JSON.');
  }
}

function sanitizeTokens(tokens: Token[]): Token[] {
  return tokens.map((t, i) => ({
    ...t,
    id: String(t.id ?? i + 1),
    text: t.text,
    hint: t.hint ? clampShort(t.hint, 80) : undefined,
    en: t.en ? clampShort(t.en, 60) : undefined,
    ar: t.ar && !hasArabic(t.ar) ? clampShort(t.ar, 60) : undefined,
  }));
}

function sanitizeWidget(w: VisualWidget): VisualWidget {
  switch (w.type) {
    case 'animated_swap_sentence':
      return {
        ...w,
        baseTokens: sanitizeTokens(w.baseTokens),
        invertedOrder: w.invertedOrder.map((x) => String(x)),
      };
    case 'contrast_card':
      return {
        ...w,
        rows: w.rows.map((r) => ({ wrong: r.wrong, right: r.right, note: r.note ? clampShort(r.note, 120) : undefined })),
      };
    case 'formula_pills':
      return { ...w, note: w.note ? clampProse(w.note) : undefined, exampleEn: w.exampleEn ? clampShort(w.exampleEn, 140) : undefined };
    case 'mouth_shape':
      return {
        ...w,
        tipEn: w.tipEn && !hasArabic(w.tipEn) ? clampProse(w.tipEn) : undefined,
        tipAr: w.tipAr && !hasArabic(w.tipAr) ? clampShort(w.tipAr, 160) : undefined,
      };
    case 'minimal_pairs':
      return w;
    case 'token_sentence':
      return { ...w, tokens: sanitizeTokens(w.tokens), arcs: w.arcs?.filter((a) => a.from >= 0 && a.to >= 0) };
    default:
      return w;
  }
}

export function sanitizeConcept(c: ConceptScreen): ConceptScreen {
  const widget = sanitizeWidget(c.visualWidget);
  return {
    ...c,
    screenType: 'visual_concept_card',
    badge: clampShort(c.badge || 'GRAMMAR', 28),
    headline: clampShort(c.headline, 80),
    ruleMicroText: clampProse(c.ruleMicroText),
    ruleEnHint: c.ruleEnHint ? clampShort(c.ruleEnHint, 150) : undefined,
    ruleArHint: c.ruleArHint && !hasArabic(c.ruleArHint) ? clampShort(c.ruleArHint, 150) : undefined,
    visualWidget: widget,
    check: c.check
      ? {
          ...c.check,
          explanation: c.check.explanation ? clampShort(c.check.explanation, 180) : undefined,
          answerIndex: Math.max(0, Math.min(c.check.options.length - 1, Math.round(c.check.answerIndex || 0))),
        }
      : undefined,
  };
}

export function sanitizeLesson(lesson: LessonAst): LessonAst {
  const concepts = lesson.concepts.map(sanitizeConcept);
  concepts.forEach((c, i) => {
    // Mandatory visual widget per concept screen
    if (!c.visualWidget) {
      concepts[i] = {
        ...c,
        visualWidget: { type: 'formula_pills', pills: [], example: '' } as unknown as VisualWidget,
      };
    }
  });
  return {
    ...lesson,
    title: clampShort(lesson.title, 80),
    concepts,
    reading: {
      ...lesson.reading,
      title: clampShort(lesson.reading.title, 80),
      vocab: lesson.reading.vocab.map((v) => ({ ...v, ar: v.ar && !hasArabic(v.ar) ? clampShort(v.ar, 160) : undefined })),
      checks: lesson.reading.checks.map((ch) => {
        const idx = ch.options.indexOf(ch.answer);
        const options = ch.options.slice(0, 4);
        return { ...ch, options, answer: idx >= 0 && idx < options.length ? ch.answer : options[0] ?? ch.answer };
      }),
    },
    listening: {
      ...lesson.listening,
      gistQuestion: {
        ...lesson.listening.gistQuestion,
        answerIndex: Math.max(0, Math.min(lesson.listening.gistQuestion.options.length - 1, Math.round(lesson.listening.gistQuestion.answerIndex || 0))),
      },
    },
    writing: {
      ...lesson.writing,
      surgery: {
        ...lesson.writing.surgery,
        hint: clampShort(lesson.writing.surgery.hint, 140),
        // ensure the broken tokens are a real permutation when possible
        brokenTokens: lesson.writing.surgery.brokenTokens.length >= 2 ? lesson.writing.surgery.brokenTokens : lesson.writing.surgery.correctOrder,
      },
      translations: lesson.writing.translations.map((t) => ({ ...t, promptAr: hasArabic(t.promptAr) ? '' : clampShort(t.promptAr ?? '', 160) })),
      freeWrite: {
        ...lesson.writing.freeWrite,
        promptAr: hasArabic(lesson.writing.freeWrite.promptAr) ? '' : clampShort(lesson.writing.freeWrite.promptAr ?? '', 160),
        minSentences: Math.max(1, Math.min(5, Math.round(lesson.writing.freeWrite.minSentences || 2))),
      },
    },
    speaking: {
      ...lesson.speaking,
      recall: lesson.speaking.recall.map((r) => ({ ...r, scenarioAr: hasArabic(r.scenarioAr) ? '' : clampShort(r.scenarioAr ?? '', 160) })),
      boss: {
        ...lesson.speaking.boss,
        mission: lesson.speaking.boss.mission.slice(0, 3),
        turns: lesson.speaking.boss.turns.slice(0, 8),
      },
    },
  };
}

/** Validate raw LLM output against the Anti-Wall-of-Text AST contract. Throws on failure. */
export function validateLesson(raw: unknown): LessonAst {
  const parsed = lessonAstSchema.parse(raw);
  const lesson = parsed as unknown as LessonAst;
  // Hard anti-wall guarantee: every explanation string must fit <= 180 chars.
  for (const c of lesson.concepts) {
    c.ruleMicroText = clampProse(c.ruleMicroText);
    if (!c.visualWidget || !c.visualWidget.type) {
      throw new Error('Concept is missing a required visual widget.');
    }
  }
  return sanitizeLesson(lesson);
}

export function validateWritingGrade(raw: unknown): WritingGrade {
  const parsed = writingGradeSchema.parse(raw);
  return {
    corrected: parsed.corrected,
    diff: parsed.diff,
    feedback: clampProse(parsed.feedback || 'Good try!'),
    errorTags: parsed.errorTags.map((t) => String(t).trim().toLowerCase().replace(/\s+/g, '_')).filter(Boolean).slice(0, 5),
    translation: parsed.translation ? clampShort(parsed.translation, 220) : undefined,
  };
}

export function validateRoleplay(raw: unknown): RoleplayReply {
  const p = roleplayReplySchema.parse(raw);
  return {
    reply: p.reply,
    translation: p.translation ?? '',
    tipAr: p.tipAr && !hasArabic(p.tipAr) ? clampShort(p.tipAr, 160) : undefined,
    tipEn: p.tipEn ? clampShort(p.tipEn, 160) : undefined,
    missionDone: p.missionDone ? p.missionDone.slice(0, 3).map(Boolean) : undefined,
  };
}

/** Local word-level diff (LCS) used when no AI key is configured. */
export function localDiff(original: string, corrected: string): WritingGrade['diff'] {
  const a = original.trim().split(/\s+/).filter(Boolean);
  const b = corrected.trim().split(/\s+/).filter(Boolean);
  const key = (w: string) => w.toLowerCase().replace(/[.,!?;:"'’]/g, '');
  const n = a.length;
  const m = b.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i][j] = key(a[i]) === key(b[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const out: WritingGrade['diff'] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (key(a[i]) === key(b[j])) {
      out.push({ type: 'same', text: b[j] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      out.push({ type: 'del', text: a[i] });
      i++;
    } else {
      out.push({ type: 'ins', text: b[j] });
      j++;
    }
  }
  while (i < n) out.push({ type: 'del', text: a[i++] });
  while (j < m) out.push({ type: 'ins', text: b[j++] });
  // merge adjacent ins/del pairs into a replace hunk for nicer pills
  const merged: WritingGrade['diff'] = [];
  for (let k = 0; k < out.length; k++) {
    const cur = out[k];
    if (cur.type === 'del' && out[k + 1]?.type === 'ins') {
      merged.push({ type: 'del', text: cur.text + ' ' + out[k + 1].text });
      merged[merged.length - 1].type = 'del';
      k++;
    } else {
      merged.push(cur);
    }
  }
  return merged;
}
