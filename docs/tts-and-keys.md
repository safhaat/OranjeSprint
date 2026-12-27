# Provider keys, pronunciation (TTS), grading and tests

This document describes the behaviour added for the curriculum refresh and the no-key release. `architecture.md` stays the spec for the overall app structure and is not edited here.

## 1. API keys: user-owned only

- No provider key is bundled. `src/ai/defaults.ts` holds only model names, voice names and timeouts.
- Keys live in `src/state/keys.ts`, separate from app settings (`src/state/settings.ts`). Storage keys: `oranje.key.gemini.v1`, `oranje.key.groq.v1`, `oranje.keys.remember.v1`.
- Fresh install: both keys are empty. The app works offline: preloaded lesson kits (Days 1–15), offline writing rules, device text-to-speech and scripted roleplay.
- Web storage policy: **session-only by default** (key disappears when the tab or app closes). "Remember on this device" is an explicit opt-in that writes to `localStorage`. A key used by browser JavaScript cannot be made fully secret from the device owner, extensions or injected same-origin scripts; this is stated in Settings.
- Legacy settings records that still contain `geminiKey` / `groqKey` are cleaned on load and never copied into the key store.
- Settings page (gear icon, top bar): separate Gemini and Groq cards with masked input, show/hide, save/replace/remove (with confirm), local format check, "Test connection" (small provider request), tail-only status (last 4 characters), model override, "Forget keys on this device". Saving or removing a key refreshes the whole Settings page (storage notice, Forget button, TTS status) and keeps the card's confirmation message.
- Errors from providers are mapped to actionable messages (`describeProviderError`) and never echo the key. Keys are not included in exports, lesson cache records, logs or URLs.
- The PWA service worker is registered on the web only. In the Android APK, startup unregisters any service worker left by an older build, clears its caches and reloads once, so an APK update never keeps serving an old JavaScript bundle.

### Provider routing (as implemented)

| Feature | Gemini key | Groq key | No key |
|---|---|---|---|
| AI lesson generation for Days 6+ | yes (primary) | chat fallback when Gemini fails | offline kit only |
| Writing feedback (free write) | yes (validated) | no | local rule-based checker |
| Boss roleplay reply + mission check | yes | chat fallback | scripted reply + local evaluator |
| Speech to text (mic) | no | Groq Whisper | browser speech recognition or typing |
| TTS audio clips | yes (background, cached) | no | device voice |

## 2. Text-to-speech: instant start

Orchestrator: `src/ai/ttsCore.ts` (`createSpeaker`), wired to the device in `src/ai/speech.ts`.

On every play request:

1. **Cached clip** (imported offline pack first, then a stored Gemini clip) plays at once. No network request.
2. On a cold cache the remote Gemini request starts **in the background** (never awaited before local speech).
3. **Device voice** starts immediately: native Android TTS (`@capacitor-community/text-to-speech`) or a real `nl-NL` browser voice when present. The generated Gemini clip is stored and used on the next replay (playing speech is not interrupted to upgrade it).
4. No device voice: wait for the remote clip and play it.
5. No device voice and remote fails: silent timing as the last resort, so the UI never hangs.

Delay controls:

- No global FIFO queue and no retry sleeps. Short words never wait behind a dialogue.
- Identical in-flight requests (text + voice) share one promise (dedupe), including prefetch + tap.
- Remote timeout 8 s (`REMOTE_TIMEOUT_MS`); a timeout does not try the fallback model.
- HTTP 429 → 10 min Gemini cooldown; HTTP 400/401/403 → 30 min cooldown. During a cooldown Gemini is skipped and device speech is used.
- A new tap cancels the previous one (token check); stale callbacks are ignored.
- Cache key `tts:v2:` + voice + whitespace-normalized text (punctuation kept); cache pruned to 800 clips.
- Prefetch: listening lines (current + next), gist, dictation, minimal pairs, reading first sentence, blitz current + next card, shadowing current + next sentence, boss opening/replies.
- Browser voices: `warmUpSpeech()` calls `getVoices()` early and refreshes on `voiceschanged`.

Instrumentation: `getTtsMetrics()` (also via `localStorage 'oranje.tts.debug' = '1'`) reports tap-to-start latency (`lastTapToStartMs`), cache hits/misses, local starts, remote requests/ok/fail, timeouts, rate limits, dedupe hits, fallback reasons and the last path. Settings → Pronunciation shows the start delay and path after "Test: hear a Dutch phrase".

## 3. Grading and feedback

- **Concept checks** (`VisualConceptCard`): a wrong pick explains why the chosen option is wrong and gives the correct option (from the concept's `explanation`).
- **Reading**: cloze wrong answers show the whole sentence with the gap; evidence questions can require **several sentences** (Day 4: both questions in the passage). Partial picks stay green until all answer sentences are found.
- **Listening**: transcript and EN translation stay hidden until the first play; 0.75x control; dictation ignores case/punctuation but checks spelling and explains word count on retries; minimal pairs say which word was heard.
- **Writing translations**: offline accepts any listed alternative, small typos, and the same words in another valid order (`sameWordBag`). With an AI key, the AI may accept other valid formulations, but its grade is validated (empty correction or error tags are rejected; the correction must be close to a valid sample).
- **Free writing**: offline checker fixes only deterministic mistakes and explains by category (zijn/hebben, V2 word order, omdat-clause, de/het, adjective, modal, perfectum, niet/geen). Result shows correction-type chips (label + category: word order, conjugation, article, spelling, vocabulary, naturalness) and says that a different but correct wording is not an error. The AI prompt requires accepting valid alternatives and not flagging style variants as errors.
- **Speaking (boss)**: missions are evaluated on the **current** reply only (`src/engines/speakingEvaluator.ts`). Offline: keyword meaning must appear in this reply, the reply needs at least two words (or a full question), and a clear grammar error blocks completion and shows the corrected form. With an AI key the roleplay reply also returns `missionDone` per mission plus a tip; the AI result is used only when well-formed and the reply passes the local grammar/length check. Old turns never complete a mission. No pronunciation accuracy is claimed.

## 4. Vocabulary and FSRS

- Blitz queue: due cards first, then new lemmas up to 25 non-cognate and 50 cognate per day. Up to 3 slots are kept for phrase cards from `phraseSources.ts` (shadowing, translation answers, recall samples), each with a real English translation on the back; they count against the cognate cap and also fill any other free slots. Seed lemmas exist in the database but count as known only after a review (`reps > 0`). Insights shows: total seeded words, cards introduced today (with caps), words reviewed at least once (active).
- Days 6–90 use shared offline kits plus day-specific concept screens (`src/curriculum/dayExtras.ts`) for days that teach more than the kit covers (for example Day 38 er + quantity, Day 49 passive with modals, Day 62 renting, Day 85/89 exam writing). Day 15 has its own A1 review kit (`review_a1`) instead of the past-tense review kit.
- FSRS scheduling data is untouched by curriculum edits; lesson cache version is `v5:day:N`.
- Seed pronunciation hints updated: `uu` = /yː/ (like French "tu"), `eu` = /øː/ (like French "peu", not "tu"), `ui` = /œy/ (no English equivalent), `oe` = /uː/, `ij` = /ɛi/.

## 5. Tests and checks

- `npm test` → Vitest (`ttsCore`, keys/settings, offline writing, speaking evaluator, session progress, Days 1–5 authored lessons, and Days 6–90 built offline lessons: structure, answer keys, token order, recall keywords, no known bad hints).
- `npm run typecheck` → `tsc --noEmit`.
- `npm run build` → production bundle. Confirm the bundle has no key-like strings: `grep -rE "gsk_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{30,}|AQ\.Ab8" dist` should return nothing (the strings in `keys.ts` / `Settings.tsx` are placeholders for validation only).
- No lint tool is configured in this repository (no ESLint config or `lint` script).

## 6. Known limitations

- Tap-to-first-audio latency is covered by unit tests (fake clock) and Settings shows the measured value on the device; a frame-accurate cold/warm measurement on a real Android phone has not been recorded here. Android emulator (Pixel 6, Google TTS nl-NL) was used.
- Browser Dutch voice availability depends on the OS/browser; Windows/Linux desktops often have none, so they use remote Gemini (needs a key) or silent timing.
- The web app cannot protect a stored key from the device owner; prefer session-only storage on shared computers.
- Previously bundled keys were exposed in the repo history; they must be revoked/rotated with Google and Groq. History was not rewritten.
- Offline writing feedback is rule-based and limited to the patterns in `src/ai/offline.ts`; it does not catch every error and never claims to.
- AI-based grading/speaking evaluation requires a user key and was tested with mocks/offline logic, not against a live provider with a valid quota key.
