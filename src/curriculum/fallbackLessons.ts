// Fixed lesson builder: authored Days 1-5 + kit-driven Days 6-90.
// Composition per day: kit concepts + that day's own focus screens + phase gate (milestone days)
// + spaced recall items drawn from earlier days. Reading and listening come from the day pack plus
// the day's growth block, so every day has its own text at its own level.
import type { DayPlan, LessonAst, SpeakingBlock } from '../types';
import { AUTHORED_LESSONS } from './authoredLessons';
import { bossForDay, KITS } from './kits';
import { minimalPairsForDay } from './kitTypes';
import { DAY_EXTRAS } from './dayExtras';
import { REVIEW_EXTRAS } from './reviewExtras';
import { DAY_PACKS } from './dayPacks';
import { DAY_GROWTH } from './dayGrowth';
import { PHASE_GATES } from './phaseGates';
import { retrievalForDay } from './retrieval';
import { pronunciationForDay } from './pronunciation';
import { LEMMAS } from './seedLemmas';
import { DAYS } from './curriculum90';

export const FALLBACK_LESSONS = AUTHORED_LESSONS;

/** Concepts per screen deck. The validator caps AI output at 7; fixed lessons never exceed it either. */
const MAX_CONCEPTS = 7;

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

const mergeUnique = <T,>(a: T[], b: T[], key: (x: T) => string): T[] => {
  const seen = new Set(a.map(key));
  return [...a, ...b.filter((x) => {
    const k = key(x);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  })];
};

/** Build a complete, deterministic AST lesson for any of the 90 days (no network needed). */
export function buildOfflineLesson(plan: DayPlan): LessonAst {
  if (AUTHORED_LESSONS[plan.day]) {
    const authored = clone(AUTHORED_LESSONS[plan.day]);
    if (!authored.concepts.some((x) => x.badge === 'PRONUNCIATION') && authored.concepts.length < MAX_CONCEPTS) {
      authored.concepts.push(pronunciationForDay(plan.day, plan.phase));
    }
    return authored;
  }
  const kit = KITS[plan.kit] ?? KITS.review;
  const base = clone(kit);
  const dayLemmas = LEMMAS.filter((l) => l.day === plan.day);
  const growth = DAY_GROWTH[plan.day];
  const pack = DAY_PACKS[plan.day];

  // Enrich reading vocab with the day's new lemmas so tap-to-peek always works.
  const vocab = [...base.reading.vocab];
  for (const l of dayLemmas) {
    if (vocab.length >= 14) break;
    if (vocab.some((v) => v.nl.toLowerCase() === l.nl.toLowerCase())) continue;
    vocab.push({ nl: l.nl, en: l.en, ar: l.ar, pron: l.pron, article: l.article ?? null });
  }
  for (const v of growth?.vocab ?? []) {
    if (vocab.some((x) => x.nl.toLowerCase() === v.nl.toLowerCase())) continue;
    vocab.push(v);
  }

  // Pad echo shadowing to 5 reps (warm-up ramp) using the translation answers.
  const shadowing: SpeakingBlock['shadowing'] = [...base.speaking.shadowing];
  for (const t of base.writing.translations) {
    if (shadowing.length >= 5) break;
    shadowing.push({ text: t.answer, translation: t.promptEn, focus: plan.grammarTags[0] });
  }
  for (const r of base.speaking.recall) {
    if (shadowing.length >= 5) break;
    if (shadowing.some((x) => x.text === r.sampleAnswer)) continue;
    shadowing.push({ text: r.sampleAnswer, translation: r.scenarioEn, focus: plan.grammarTags[0] });
  }

  // Speaking recall built from the day's new vocabulary, with an Arabic scenario prompt.
  const recall = [...base.speaking.recall];
  const firstLemma = dayLemmas.find((l) => l.article === 'de' || l.article === 'het') ?? null;
  if (firstLemma) {
    const art = firstLemma.article ? `${firstLemma.article} ` : '';
    recall.push({
      scenarioEn: `Say where the ${firstLemma.en} is.`,
      scenarioAr: `قول ${firstLemma.ar} فين مكان${firstLemma.article === 'de' ? 'ها' : 'ه'}.`,
      cueNl: `${firstLemma.article === 'het' ? 'Het' : 'De'} ${firstLemma.nl} is ...`,
      sampleAnswer: `De ${art}${firstLemma.nl} is in de kamer.`,
      keywords: [firstLemma.nl],
    });
  }
  if (recall.length < 2) {
    recall.push({
      scenarioEn: 'Introduce yourself in one sentence.',
      scenarioAr: 'عرّف بنفسك في جملة واحدة.',
      cueNl: 'Ik ben ...',
      sampleAnswer: 'Ik ben Sam en ik leer Nederlands.',
      keywords: ['ik ben'],
    });
  }

  const boss = clone(bossForDay(plan.day));
  // One open-ended mission so the boss rewards a longer answer, not just keywords.
  boss.mission = [
    ...boss.mission,
    { label: 'Add one extra detail (time, place or feeling)', keywords: ['gisteren', 'morgen', 'hier', 'daar', 'thuis', 'lekker', 'mooi', 'heel', 'erg', 'gezellig', 'op', 'in', 'naar'] },
  ];
  if (plan.isMilestone) {
    boss.setting = `${boss.setting} (Boss-dag ${plan.day}: laat zien wat je kunt!)`;
  }

  const minimalPairs = minimalPairsForDay(plan.day, plan.phase);
  const extras = [...(DAY_EXTRAS[plan.day] ?? []), ...(REVIEW_EXTRAS[plan.day] ?? [])].map((x) => clone(x));
  // Phase exit gates on the four milestone days: the four structures that block B1.
  const gates = plan.isMilestone ? clone(PHASE_GATES[plan.phase] ?? []) : [];
  // Spaced recall from everything taught before today.
  const learnedTags = DAYS.filter((d) => d.day < plan.day).flatMap((d) => d.grammarTags);
  const recallCards = retrievalForDay(plan.day, learnedTags, plan.isMilestone ? 1 : 2);

  const concepts = [
    ...base.concepts.map((c) => ({
      ...c,
      badge: c.badge || plan.grammarTags[0]?.toUpperCase() || 'GRAMMATICA',
    })),
    pronunciationForDay(plan.day, plan.phase),
    ...extras,
    ...gates,
    ...recallCards,
  ].slice(0, MAX_CONCEPTS);

  // Two extra translation tasks built from the day's new vocabulary, with an Arabic prompt.
  if (firstLemma) {
    const art = firstLemma.article ? `${firstLemma.article} ` : '';
    base.writing.translations = [
      ...base.writing.translations,
      { promptEn: `I see the ${firstLemma.en}.`, promptAr: `أنا شايف ${firstLemma.ar}.`, answer: `Ik zie ${art}${firstLemma.nl}.` },
      { promptEn: `Where is the ${firstLemma.en}?`, promptAr: `${firstLemma.ar} فين؟`, answer: `Waar is ${art}${firstLemma.nl}?` },
    ];
  }

  // Reading: the day's own text plus its growth paragraph, and the day's own checks.
  const packedReading = pack ? clone(pack.reading) : null;
  const readingText = packedReading
    ? [packedReading.text, growth?.reading2].filter(Boolean).join(' ')
    : base.reading.text;
  const readingChecks = mergeUnique(
    packedReading?.checks ?? base.reading.checks,
    growth?.check ? [growth.check] : [],
    (chk) => `${chk.before}|${chk.after}`,
  ).slice(0, 3);

  // Listening: the day's own dialogue plus two extra turns, no shared filler.
  const packedListening = pack ? clone(pack.listening) : null;
  const listeningScript = packedListening ? [...packedListening.script, ...(growth?.listening ?? [])] : base.listening.script;

  return {
    day: plan.day,
    title: plan.title,
    grammarTags: plan.grammarTags,
    concepts,
    reading: {
      ...(packedReading ?? base.reading),
      text: readingText,
      checks: readingChecks,
      vocab: packedReading?.vocab.length ? mergeUnique(packedReading.vocab, vocab, (v) => v.nl.toLowerCase()) : vocab,
    },
    listening: packedListening
      ? {
          ...packedListening,
          script: listeningScript,
          minimalPairs: packedListening.minimalPairs.length ? packedListening.minimalPairs : minimalPairs,
        }
      : { ...base.listening, minimalPairs },
    writing: base.writing,
    speaking: {
      shadowing,
      recall,
      boss,
    },
  };
}
