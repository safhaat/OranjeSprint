// Offline deterministic fallbacks: writing diff rules and scripted roleplay replies.
import type { ChatTurn, RoleplayReply, WritingGrade } from '../types';
import { localDiff } from './validator';

/** Lowercase words without punctuation, used for word-bag and overlap checks. */
function normalizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-zà-öø-ÿ0-9'\s]/gi, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

type RuleTo = string | ((match: string, ...groups: string[]) => string);

interface Rule {
  re: RegExp;
  to: RuleTo;
  tag: string;
}

// Bare (without -e) form of the -e adjective, used after "een" + het-word: een grote tuin → een groot huis.
const HET_KAAL: Record<string, string> = {
  grote: 'groot',
  kleine: 'klein',
  mooie: 'mooi',
  leuke: 'leuk',
  nieuwe: 'nieuw',
  oude: 'oud',
  dure: 'duur',
  goede: 'goed',
  slechte: 'slecht',
  rode: 'rood',
  hoge: 'hoog',
  lage: 'laag',
  blauwe: 'blauw',
  witte: 'wit',
  zwarte: 'zwart',
  groene: 'groen',
  lege: 'leeg',
  volle: 'vol',
  warme: 'warm',
  koude: 'koud',
  lange: 'lang',
  korte: 'kort',
};

// Short, category-specific reasons shown in offline writing feedback.
const OFFLINE_TAG_TIPS: Record<string, string> = {
  zijn_hebben: 'use the right form of zijn/hebben with the subject (ik ben, hij heeft).',
  v2_order: 'keep the verb in position 2; after a time word the subject comes after the verb.',
  bijzin: 'in an omdat-clause the verb goes to the end.',
  de_het: 'check de or het with the noun.',
  adjectief: 'use -e after de-words and after een + het-word no -e; compare with dan.',
  modaal: 'use the right modal form and put the second verb at the end.',
  perfectum: 'movement verbs take zijn; check the participle.',
  niet_geen: 'use geen before a noun and niet for the rest.',
  overig: 'check the reflexive pronoun.',
};

// Common A0-A2 mistakes. Each rule is a safe, deterministic rewrite.
const RULES: Rule[] = [
  // zijn / hebben
  { re: /\bik is\b/gi, to: 'ik ben', tag: 'zijn_hebben' },
  { re: /\bik bent\b/gi, to: 'ik ben', tag: 'zijn_hebben' },
  { re: /\bik hebben\b/gi, to: 'ik heb', tag: 'zijn_hebben' },
  { re: /\bjij is\b/gi, to: 'jij bent', tag: 'zijn_hebben' },
  { re: /\bjij heeft\b/gi, to: 'jij hebt', tag: 'zijn_hebben' },
  { re: /\bu ben\b/gi, to: 'u bent', tag: 'zijn_hebben' },
  { re: /\bhij ben\b/gi, to: 'hij is', tag: 'zijn_hebben' },
  { re: /\bhij heb\b/gi, to: 'hij heeft', tag: 'zijn_hebben' },
  { re: /\bhij hebben\b/gi, to: 'hij heeft', tag: 'zijn_hebben' },
  { re: /\bzij ben\b/gi, to: 'zij is', tag: 'zijn_hebben' },
  { re: /\bzij heb\b/gi, to: 'zij heeft', tag: 'zijn_hebben' },
  { re: /\bhet ben\b/gi, to: 'het is', tag: 'zijn_hebben' },
  { re: /\bwij is\b/gi, to: 'wij zijn', tag: 'zijn_hebben' },
  { re: /\bwij bent\b/gi, to: 'wij zijn', tag: 'zijn_hebben' },
  { re: /\bjullie is\b/gi, to: 'jullie zijn', tag: 'zijn_hebben' },
  { re: /\bjullie bent\b/gi, to: 'jullie zijn', tag: 'zijn_hebben' },
  // modals
  { re: /\bhij kun\b/gi, to: 'hij kan', tag: 'modaal' },
  { re: /\bhij wilt\b/gi, to: 'hij wil', tag: 'modaal' },
  { re: /\bwij wilt\b/gi, to: 'wij willen', tag: 'modaal' },
  { re: /\bjij wil\b/gi, to: 'jij wilt', tag: 'modaal' },
  { re: /\bjij kun\b/gi, to: 'jij kunt', tag: 'modaal' },
  // negation
  { re: /\bniet een\b/gi, to: 'geen', tag: 'niet_geen' },
  { re: /\bgeen (\w+) niet\b/gi, to: 'geen $1', tag: 'niet_geen' },
  // V2 word order: time/place/comment first -> verb before subject ("Vandaag ik drink koffie" -> "Vandaag drink ik koffie")
  {
    re: /(^|[.!?]\s+)(Vandaag|Morgen|Gisteren|Nu|Dan|Daarna|Straks|Vanavond|Vanmorgen|Altijd|Nooit|Vaak|Soms|Meestal|Ook|Eigenlijk|Natuurlijk|Hier|Daar|Ergens|Overal|Thuis|Binnenkort|Meteen|Eerst|Toch|Misschien|Gelukkig|Helaas|Volgende week|Elke dag|In het weekend|Maandag|Dinsdag|Woensdag|Donderdag|Vrijdag|Zaterdag|Zondag)\s+(ik|jij|hij|zij|het|wij|jullie|u)\s+(\w+)\b/g,
    to: (_m, pre, front, subj, verb) => `${pre}${front} ${verb} ${subj}`,
    tag: 'v2_order',
  },
  // omdat-clause: finite verb (zijn/hebben) goes to the end ("omdat ik ben moe" -> "omdat ik moe ben")
  { re: /\bomdat (ik|jij|hij|zij|het|wij|jullie|u) (ben|bent|is|zijn|heb|hebt|heeft|hebben) ([^.,!?;]+)/gi, to: 'omdat $1 $3 $2', tag: 'bijzin' },
  // perfectum: movement with a destination takes zijn. "Heb ... gefietst" is also correct (focus on the activity),
  // so only clear cases are rewritten.
  { re: /\bik heb naar (\w+) gegaan\b/gi, to: 'ik ben naar $1 gegaan', tag: 'perfectum' },
  { re: /\bik heb thuis gebleven\b/gi, to: 'ik ben thuis gebleven', tag: 'perfectum' },
  // de / het
  { re: /\bde (huis|boek|raam|bed|kind|meisje|station|kantoor)\b/gi, to: 'het $1', tag: 'de_het' },
  { re: /\bhet (tafel|stoel|deur|straat|stad|fiets|auto|sleutel|kamer)\b/gi, to: 'de $1', tag: 'de_het' },
  // adjectives: -e after een + het-word, comparative "dan"
  {
    re: /\been (grote|kleine|mooie|leuke|nieuwe|oude|dure|goede|slechte|rode|hoge|lage|blauwe|witte|zwarte|groene|lege|volle|warme|koude|lange|korte) (huis|boek|raam|bed|kind|meisje|station|kantoor|probleem|idee|glas|brood|vlees|water|geld|weer|verhaal)\b/gi,
    to: (_m, adj, noun) => `een ${HET_KAAL[adj.toLowerCase()] ?? adj} ${noun}`,
    tag: 'adjectief',
  },
  // hoeven + niet + te + infinitive ("Ik hoef vandaag niet werken." -> "... niet te werken.")
  { re: /\b(hoef|hoeft|hoeven) ([^.,!?;]*?)\b(niet|nooit) (\w+)(?=[.,!?;]|$)/gi, to: '$1 $2$3 te $4', tag: 'modaal' },
  { re: /\b(groter|kleiner|ouder|jonger|beter|duurder|goedkoper|mooier|leukst?|meer) als\b/gi, to: '$1 dan', tag: 'adjectief' },
  { re: /\bmeer slim\b/gi, to: 'slimmer', tag: 'adjectief' },
  { re: /\bik vergis\b(?! me)/gi, to: 'ik vergis me', tag: 'overig' },
];

/** True when two sentences use the same words in another valid order, ignoring case and punctuation. */
export function sameWordBag(a: string, b: string): boolean {
  const wa = normalizeWords(a);
  const wb = normalizeWords(b);
  if (!wa.length || wa.length !== wb.length) return false;
  return [...wa].sort().join(' ') === [...wb].sort().join(' ');
}

/** Rule-based grading when no AI key is available. Honest but limited. */
export function offlineWritingGrade(prompt: string, text: string, sample?: string): WritingGrade {
  let corrected = text.trim();
  const tags = new Set<string>();
  for (const rule of RULES) {
    const repl = typeof rule.to === 'string' ? rule.to : (rule.to as unknown as (...args: string[]) => string);
    const next = corrected.replace(rule.re, repl as (substring: string, ...args: string[]) => string);
    if (next !== corrected) {
      tags.add(rule.tag);
      corrected = next;
    }
  }
  // Capitalise the first letter of every sentence.
  corrected = corrected.replace(/(^|[.!?]\s+)([a-zà-öø-ÿ])/g, (_m, p1: string, p2: string) => p1 + p2.toUpperCase());

  const diff = localDiff(text, corrected);
  const tagList = [...tags];
  const tips = [...new Set(tagList.map((t) => OFFLINE_TAG_TIPS[t] ?? 'compare the red and green words'))];
  let feedback: string;
  if (tips.length) {
    feedback = `Why: ${tips.join(' ')}`;
  } else {
    feedback = 'No clear rule-based mistake found. A different but correct wording is not an error.';
  }
  if (feedback.length > 180) feedback = feedback.slice(0, 177) + '…';
  return {
    corrected,
    diff,
    feedback,
    errorTags: tagList,
    offline: true,
  };
}

export interface OfflineRoleplayArgs {
  persona: string;
  turns: { nl: string; en: string }[];
  missions: { label: string; keywords: string[] }[];
  missionDone: boolean[];
  history: ChatTurn[];
}

/** Scripted fallback: cycles through the boss script and nudges open missions. */
export function offlineRoleplayReply(args: OfflineRoleplayArgs): RoleplayReply {
  const assistantTurns = args.history.filter((t) => t.role === 'assistant').length;
  const script = args.turns.length ? args.turns : [{ nl: 'Vertel eens wat meer?', en: 'Tell me a bit more?' }];
  const turn = script[assistantTurns % script.length];
  const openIndex = args.missionDone.findIndex((d) => !d);
  const tipAr =
    openIndex >= 0
      ? `Try to use this in your reply: ${args.missions[openIndex].label}`
      : 'Great! Add another short sentence.';
  return {
    reply: turn.nl,
    translation: turn.en,
    tipAr,
  };
}
