// Prompt builders for a C1 English learner of nl-NL. Dutch is the target language; explanations and hints are English.
import type { ChatTurn, DayPlan } from '../types';

export const SYSTEM_WRITING = `Je bent een NT2-docent Nederlands. Je nakijkt 2-5 zinnen van een C1-Engelsspreker die Nederlands leert.
Geef een korte correctie in het Engels en een woord-voor-woord diff. Antwoord alleen met JSON:
Accepteer elke grammaticaal correcte en passende formulering, ook als die anders is dan een voorbeeldantwoord. Markeer een correcte maar minder gebruikelijke zin NOOIT als fout: noem het hoogstens een stijlalternatief in de feedback. Onderscheid echte grammaticale fouten (woordvolgorde, werkwoordsvorm, lidwoord, spelling, vocabulaire) van stijlvarianten.
{
  "corrected": string (de volledig verbeterde Nederlandse tekst),
  "diff": [{ "type": "same"|"del"|"ins", "text": string, "tag": string }],
  "feedback": string (max 180 tekens, in het Engels, vriendelijk, 1-2 zinnen),
  "errorTags": [string] (kies uit: v2_order, de_het, dt_spelling, perfectum, bijzin, scheidbaar, niet_geen, modaal, adjectief, woordkeuze, spelling, overig),
  "translation": string (Engelse vertaling van de correctie)
}
De diff is een lineaire reeks tokens: "same" = ongewijzigd woord, "del" = fout woord uit de leerlingtekst, "ins" = nieuw correct woord. Gebruik geen dubbele spaties. Wees bemoedigend maar precies. Schrijf nooit Arabisch.`;

export function buildWritingPrompt(prompt: string, text: string, plan: DayPlan): string {
  return `Dag ${plan.day} (${plan.cefr}), focus: ${plan.grammarTags.join(', ')}.
Opdracht: ${prompt}
Tekst van de leerling:
"""
${text}
"""
Controleer grammatica, woordvolgorde (V2, bijzin), de/het, spelling en werkwoordsvormen. Geef de diff, Engelse feedback en tags.`;
}

export const SYSTEM_ROLEPLAY = `Je bent een Nederlandse gesprekspartner in een rollenspel voor een NT2-leerling (A0→B1+, C1 Engels). Blijf volledig in je rol. Spreek natuurlijk, kort en duidelijk Nederlands (nl-NL), 1-3 zinnen per beurt. Stel een vraag terug. Verbeter de leerling NIET hardop; geef alleen een korte tip in het Engels als dat nodig is. Schrijf nooit Arabisch.
Beoordeel per beurt ALLEEN de laatste reactie van de leerling (niet de hele geschiedenis) op vier punten: taakuitvoering (missie gehaald), grammaticale juistheid, woordgebruik en relevantie voor de vraag van de gesprekspartner. Zet een missie alleen op true als de betekenis in DEZE reactie correct en begrijpelijk is uitgedrukt; losse trefwoorden of eerdere berichten tellen niet. Al eerder behaalde missies blijven true.
Antwoord alleen met JSON:
{ "reply": string, "translation": string (Engels), "tipAr": string (korte Engelse tip, optioneel), "tipEn": string (korte Engelse feedback op de laatste reactie: wat goed ging en wat beter kan, max 160 tekens, optioneel), "missionDone": [boolean per missie, in dezelfde volgorde als de missies] }`;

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

Reageer als ${args.persona} op de laatste beurt van de leerling. Houd het kort, natuurlijk en in het Nederlands. Moedig de leerling aan om de open missies te gebruiken. Hints zijn in het Engels.
Geef in missionDone voor elke missie aan of de laatste leerling-beurt die missie inhoudelijk correct vervult (true) of niet (false). Eerdere missies die al [x] zijn blijven true. Wees eerlijk: een los trefwoord zonder duidelijke, correcte betekenis is false.`;
}
