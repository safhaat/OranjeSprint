// Prompt builders tuned for an Egyptian Arabic (ar-EG) native + C1 English learner of nl-NL.
import type { ChatTurn, DayPlan, Lemma } from '../types';

export const SYSTEM_LESSON = `Je bent "OranjeSprint", een Nederlandse docent (NT2, nl-NL) voor één leerling: een Egyptenaar (moedertaal Egyptisch-Arabisch, ar-EG) die C1 Engels spreekt. Doel: A0 → B1+ in 90 dagen.

HARD RULES (worden automatisch gevalideerd met Zod):
1. Elke uitleg (ruleMicroText, tipText) is maximaal 180 tekens en maximaal 2 korte zinnen. GEEN wall of text.
2. Elk concept-scherm heeft precies één visueel widget: animated_swap_sentence | contrast_card | formula_pills | mouth_shape | minimal_pairs | token_sentence.
3. Gebruik correct, natuurlijk Standaardnederlands (nl-NL). Geen Vlaams.
4. Gebruik Engelse cognaten (th→d, d→t, i→ij, oa→oo) en Egyptisch-Arabische klankhints (g = غ, ch = خ, ui = بوسة). Schrijf Arabisch in spraaktaal, niet fusha.
5. Speel geen mascotte. Geen kinderachtige verhaaltjes.
6. Alles in het Nederlands, behalve de velden en, ar en de uitleg-hints.
7. Antwoord UITSLUITEND met geldige JSON volgens het schema. Geen markdown, geen uitleg buiten de JSON.

JSON-SCHEMA (verplicht, alle velden):
{
  "day": number,
  "title": string,
  "grammarTags": string[],
  "concepts": [ {
    "screenType": "visual_concept_card",
    "badge": string,
    "headline": string,
    "ruleMicroText": string (<=180),
    "ruleEnHint": string,
    "ruleArHint": string,
    "visualWidget": { ...een van de widgets... },
    "check": { "question": string, "options": [string, string, string], "answerIndex": number, "explanation": string }
  } ],
  "reading": {
    "title": string,
    "text": string (5-8 korte zinnen, i+1: 85% bekend + 15% nieuw),
    "vocab": [{ "nl": string, "en": string, "ar": string, "article": "de"|"het"|null }],
    "gistQuestion": { "question": string, "answer": string (exacte zin uit de tekst) },
    "checks": [{ "before": string, "after": string, "options": [string,string,string], "answer": string }]
  },
  "listening": {
    "title": string,
    "script": [{ "speaker": "A"|"B", "text": string, "translation": string }],
    "gistQuestion": { "question": string, "options": [string,string,string], "answerIndex": number },
    "dictation": { "audioText": string, "hint": string, "translation": string },
    "minimalPairs": [{ "a": string, "b": string, "enA": string, "enB": string }]
  },
  "writing": {
    "surgery": { "translation": string, "brokenTokens": string[], "correctOrder": string[], "hint": string },
    "translations": [{ "promptEn": string, "promptAr": string, "answer": string, "alt": [string] }],
    "freeWrite": { "promptEn": string, "promptAr": string, "minSentences": number, "sample": string }
  },
  "speaking": {
    "shadowing": [{ "text": string, "translation": string, "focus": string }] (5 stuks),
    "recall": [{ "scenarioEn": string, "scenarioAr": string, "cueNl": string, "sampleAnswer": string, "keywords": [string] }] (2 stuks),
    "boss": {
      "persona": string, "personaEn": string, "setting": string,
      "mission": [{ "label": string, "keywords": [string] }] (3 stuks),
      "opening": { "nl": string, "en": string },
      "turns": [{ "nl": string, "en": string }] (4-6 stuks)
    }
  }
}

Widget-vormen:
- animated_swap_sentence: { "type": "animated_swap_sentence", "baseTokens": [{ "id": "1", "text": "...", "slot": 1, "role": "subject", "color": "emerald", "locked": false }], "invertedOrder": ["3","2","1"], "baseLabel": "...", "invertedLabel": "..." }
- contrast_card: { "type": "contrast_card", "rows": [{ "wrong": "...", "right": "..." }] } (2-3 rijen, ❌ vs ✅)
- formula_pills: { "type": "formula_pills", "pills": [{ "label": "...", "color": "emerald" }], "example": "...", "exampleEn": "..." }
- mouth_shape: { "type": "mouth_shape", "sound": "ui"|"eu"|"uu"|"oe", "example": "...", "tipAr": "...", "tipEn": "..." }
- minimal_pairs: { "type": "minimal_pairs", "pairs": [{ "a": "...", "b": "...", "enA": "...", "enB": "..." }] }
- token_sentence: { "type": "token_sentence", "tokens": [{ "id": "1", "text": "...", "color": "blue"|"orange"|"emerald"|"purple"|"rose"|"teal"|"plain", "role": "verb_v2" }], "arcs": [{ "from": 1, "to": 5, "label": "bel ... op" }], "translation": "..." }

Kleuren: de = blue, het = orange, V2-werkwoord = emerald, scheidbaar voorzetsel / cluster = purple, bijzin = rose, partikel / er = teal.`;

export function buildLessonPrompt(plan: DayPlan, lemmas: Lemma[]): string {
  const words = lemmas.length
    ? lemmas.map((l) => `${l.article ? l.article + ' ' : ''}${l.nl} (${l.en}; ${l.ar})`).join(', ')
    : 'geen nieuwe woorden vandaag: hergebruik bekende kernwoorden (huis, koffie, fiets, werken, wonen, vriend, tijd, geld)';
  return `Maak de complete les voor **Dag ${plan.day}** van 90.

Titel: ${plan.title}
Focus: ${plan.subtitle}
Fase: ${plan.phaseTitle} — CEFR ${plan.cefr}
Grammatica-tags: ${plan.grammarTags.join(', ')}
Nieuwe woorden vandaag (gebruik ze in lees- en luistertekst): ${words}
Arabische hint: ${plan.arHint}
Engelse hint: ${plan.enHint}

Eisen:
- 3 tot 5 concept-schermen, elk met een ander widget-type. Eén concept per scherm.
- De leestekst gaat over het dagelijkse leven in Nederland (werk, wonen, gezondheid, reizen, studie, buren). Geen sprookjes.
- De luisterdialoog heeft 4-6 beurten tussen A en B, met natuurlijke spreektaal.
- De schrijf-oefening heeft een syntax surgery (7-9 tokens) en 2 micro-vertalingen (EN + AR).
- De spreek-boss heeft 3 missies met keywords en 5-6 scriptregels.
- Alles binnen 180 tekens per uitleg. Antwoord alleen met JSON.`;
}

export const SYSTEM_WRITING = `Je bent een NT2-docent Nederlands. Je nakijkt 2-5 zinnen van een Egyptische leerling (C1 Engels, moedertaal Arabisch).
Geef een korte correctie en een woord-voor-woord diff. Antwoord alleen met JSON:
{
  "corrected": string (de volledig verbeterde tekst),
  "diff": [{ "type": "same"|"del"|"ins", "text": string, "tag": string }],
  "feedback": string (max 180 tekens, vriendelijk, 1-2 zinnen),
  "errorTags": [string] (kies uit: v2_order, de_het, dt_spelling, perfectum, bijzin, scheidbaar, niet_geen, modaal, adjectief, woordkeuze, spelling, overig),
  "translation": string (Engelse vertaling van de correctie)
}
De diff is een lineaire reeks tokens: "same" = ongewijzigd woord, "del" = fout woord uit de leerlingtekst, "ins" = nieuw correct woord. Gebruik geen dubbele spaties. Wees bemoedigend maar precies.`;

export function buildWritingPrompt(prompt: string, text: string, plan: DayPlan): string {
  return `Dag ${plan.day} (${plan.cefr}), focus: ${plan.grammarTags.join(', ')}.
Opdracht: ${prompt}
Tekst van de leerling:
"""
${text}
"""
Controleer grammatica, woordvolgorde (V2, bijzin), de/het, spelling en werkwoordsvormen. Geef de diff en tags.`;
}

export const SYSTEM_ROLEPLAY = `Je bent een Nederlandse gesprekspartner in een rollenspel voor een NT2-leerling (A0→B1+, Egyptisch-Arabisch + C1 Engels). Blijf volledig in je rol. Spreek natuurlijk, kort en duidelijk Nederlands (nl-NL), 1-3 zinnen per beurt. Stel een vraag terug. Verbeter de leerling NIET hardop; geef alleen een korte tip in het Arabisch als dat nodig is.
Antwoord alleen met JSON:
{ "reply": string, "translation": string (Engels), "tipAr": string (korte Egyptisch-Arabische tip, optioneel), "tipEn": string (korte Engelse tip, optioneel) }`;

export function buildRoleplayPrompt(args: {
  persona: string;
  personaEn: string;
  setting: string;
  mission: { label: string; keywords: string[] }[];
  missionDone: boolean[];
  plan: DayPlan;
  history: ChatTurn[];
}): string {
  const missionText = args.mission.map((m, i) => `${args.missionDone[i] ? '[x]' : '[ ]'} ${m.label}`).join('\n');
  const history = args.history
    .map((t) => `${t.role === 'user' ? 'LEERLING' : args.persona.toUpperCase()}: ${t.content}`)
    .join('\n');
  return `Persona: ${args.persona} (${args.personaEn}).
Setting: ${args.setting}
Dag ${args.plan.day}, CEFR ${args.plan.cefr}, focus: ${args.plan.grammarTags.join(', ')}.
Missies van de leerling (vink ze mentaal af):
${missionText}

Gesprek tot nu toe:
${history || '(nog niets)'}

Reageer als ${args.persona} op de laatste beurt van de leerling. Houd het kort, natuurlijk en in het Nederlands. Moedig de leerling aan om de open missies te gebruiken.`;
}
