// Shared word lookup for tap-to-translate in reading, listening and concept sentences.
// Order: lesson vocab -> seed lemmas -> core glossary -> light morphology on the glossary.
import type { Article, ReadingVocab } from '../types';
import { LEMMA_BY_ID } from './seedLemmas';
import { GLOSSARY } from './glossary';
import { arabicFor } from './arGlossary';
import { EXTRA_EN } from './inflections';
import { hasArabic } from '../utils/text';

export interface WordInfo {
  nl: string;
  en?: string;
  ar?: string;
  pron?: string;
  article?: Article | null;
}

/** Older vocab entries stored English phonetics in `ar`; keep them as `pron` instead of losing them. */
function splitHint(value?: string): { ar?: string; pron?: string } {
  if (!value) return {};
  return hasArabic(value) ? { ar: value } : { pron: value };
}

export const cleanWord = (w: string) => w.toLowerCase().replace(/^[^a-zà-öø-ÿ0-9']+|[^a-zà-öø-ÿ0-9']+$/gi, '');
export const stripPunct = (w: string) => w.replace(/[.,!?;:"'()]/g, '');

export { GLOSSARY };

const ARTICLES: Record<string, Article> = { de: 'de', het: 'het' };

function fromGlossary(w: string, raw: string): WordInfo | undefined {
  // Base glossary first, then inflected surface forms (gekocht, bezochten, buurtbewoners).
  const en = GLOSSARY[w] ?? EXTRA_EN[w];
  if (en) {
    const article = ARTICLES[w] ?? null;
    return { nl: article ? raw.replace(/[.,!?;:"'()]/g, '') : w, en, ar: arabicFor(w), article };
  }
  return undefined;
}

/** Inflection fallbacks when the exact form is not in the glossary. */
function morphCandidates(w: string): string[] {
  const out: string[] = [];
  const add = (s: string) => {
    if (s.length >= 2 && !out.includes(s)) out.push(s);
  };
  // Common spoken contractions and spelling variants.
  const contraction: Record<string, string> = {
    "'t": 'het', 't': 'het', "'k": 'ik', 'k': 'ik', "'m": 'mijn', "m'n": 'mijn', "d'r": 'er', "d'rvan": 'ervan', 'ff': 'even', 'effe': 'even', 'ie': 'hij', 'ze': 'zij',
  };
  if (contraction[w]) add(contraction[w]);

  // Plurals, verb forms, adjective -e: strip a suffix and try common stem repairs.
  const tryStem = (stem: string) => {
    add(stem);
    add(stem + 'e');
    add(stem + 'en');
    // adjective -e / plural vowel and consonant repair: grote -> groot, dikke -> dik, huizen -> huis, bomen -> boom
    if (stem.length >= 2) {
      const last = stem[stem.length - 1];
      const prev = stem[stem.length - 2];
      if (last === prev) add(stem.slice(0, -1));
      if (/[aeiou]/.test(last)) add(stem + last);
      if (last === 'z') add(stem.slice(0, -1) + 's');
      if (last === 'v') add(stem.slice(0, -1) + 'f');
      if (last === 'd') add(stem.slice(0, -1) + 't');
    }
  };
  for (const suf of ['en', 'de', 'te', 't', 'e', 's', 'n']) {
    if (w.length > suf.length + 1 && w.endsWith(suf)) tryStem(w.slice(0, -suf.length));
  }
  // Comparatives and superlatives: groter -> groot, duurder -> duur, warmer -> warm, het warmst -> warm.
  if (w.endsWith('der') && w.length > 4) tryStem(w.slice(0, -3));
  if (w.endsWith('er') && w.length > 3) tryStem(w.slice(0, -2));
  if (w.endsWith('st') && w.length > 3) tryStem(w.slice(0, -2));
  if (w.endsWith('ste') && w.length > 4) tryStem(w.slice(0, -3));
  // Diminutives: kaartje -> kaart, kopje -> kop, huisje -> huis.
  if (w.endsWith('je') && w.length > 3) {
    const base = w.slice(0, -2);
    add(base);
    add(base + 'e');
    if (base.endsWith('p') || base.endsWith('t') || base.endsWith('k')) add(base + base.slice(-1));
  }
  // Past participles: gewerkt -> werk -> werken, gemaakt -> maak -> maken, geopend -> open -> openen.
  if (w.startsWith('ge') && w.length > 4) {
    const rest = w.slice(2);
    tryStem(rest);
    if (rest.endsWith('d') || rest.endsWith('t')) tryStem(rest.slice(0, -1));
    add(rest + 'en');
  }
  // Prefix forms: opgebeld, afgemaakt, thuisgewerkt.
  for (const p of ['op', 'af', 'uit', 'mee', 'thuis', 'terug', 'aan', 'bij', 'in', 'naar', 'voor', 'over', 'weg', 'door', 'rond', 'samen', 'klaar', 'vast', 'langs', 'tegen']) {
    if (w.startsWith(p) && w.length > p.length + 2) {
      const rest = w.slice(p.length);
      add(rest);
      add(p);
      if (rest.startsWith('ge') && rest.length > 4) {
        const r2 = rest.slice(2);
        tryStem(r2);
        add(p + r2);
      }
    }
  }
  return out;
}

export function lookupWord(raw: string, vocab: ReadingVocab[] = []): WordInfo {
  const w = cleanWord(raw);
  const visible = stripPunct(raw);
  if (!w) return { nl: visible };

  const v = vocab.find((x) => cleanWord(x.nl) === w);
  if (v) {
    const hint = splitHint(v.ar);
    return { nl: v.nl, en: v.en, ar: hint.ar ?? arabicFor(w), pron: hint.pron, article: v.article ?? null };
  }

  const lemma = LEMMA_BY_ID[w] ?? Object.values(LEMMA_BY_ID).find((l) => l.nl.toLowerCase() === w);
  if (lemma) return { nl: lemma.nl, en: lemma.en, ar: lemma.ar || arabicFor(w), pron: lemma.pron, article: lemma.article ?? null };

  const direct = fromGlossary(w, raw);
  if (direct) return direct;

  for (const cand of morphCandidates(w)) {
    const l = LEMMA_BY_ID[cand];
    if (l) return { nl: l.nl, en: l.en, ar: l.ar || arabicFor(w), pron: l.pron, article: l.article ?? null };
    const g = fromGlossary(cand, raw);
    if (g) return { ...g, nl: visible, ar: g.ar ?? arabicFor(w) };
  }

  const ar = arabicFor(w);
  return { nl: visible, ar };
}
