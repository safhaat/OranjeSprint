# Provider keys, pronunciation (TTS), grading and tests

This document describes provider keys, pronunciation (TTS), grading and tests. `architecture.md` describes the overall app structure.
For the optional offline edge-tts audio pack, see `docs/audio-pack.md`.

## 1. API keys: user-owned only

- No provider key is bundled. `src/ai/defaults.ts` holds only model names, voice names and timeouts.
- Keys live in `src/state/keys.ts`, separate from app settings (`src/state/settings.ts`). Storage keys: `oranje.key.gemini.v1`, `oranje.key.groq.v1`, `oranje.keys.remember.v1`.
- Fresh install: both keys are empty. The app works offline: all 90 lessons are fixed and built into the app, plus offline writing rules, device text-to-speech and scripted roleplay.
- Web storage policy: **session-only by default** (key disappears when the tab or app closes). "Remember on this device" is an explicit opt-in that writes to `localStorage`. A key used by browser JavaScript cannot be made fully secret from the device owner, extensions or injected same-origin scripts; this is stated in Settings.
- Legacy settings records that still contain `geminiKey` / `groqKey` are cleaned on load and never copied into the key store.
- Settings page (gear icon, top bar): separate Gemini and Groq cards with masked input, show/hide, save/replace/remove (with confirm), local format check, "Test connection" (small provider request), tail-only status (last 4 characters), model override, "Forget keys on this device". Saving or removing a key refreshes the whole Settings page (storage notice, Forget button, TTS status) and keeps the card's confirmation message.
- Errors from providers are mapped to actionable messages (`describeProviderError`) and never echo the key. Keys are not included in exports, lesson cache records, logs or URLs.
- The PWA service worker is registered on the web only. In the Android APK, startup unregisters any service worker left by an older build, clears its caches and reloads once, so an APK update never keeps serving an old JavaScript bundle.

### Provider routing (as implemented)

| Feature | Gemini key | Groq key | No key |
|---|---|---|---|
| Lessons (Days 1–90) | never AI: fixed in-app content | never AI: fixed in-app content | fixed in-app content |
| Writing feedback (free write) | yes (validated) | no | local rule-based checker |
| Boss roleplay reply + mission check | yes | chat fallback | scripted reply + local evaluator |
| Speech to text (mic) | no | Groq Whisper | browser speech recognition or typing |
| TTS audio clips | yes (background, cached) | no | device voice |

## 2. Text-to-speech: instant start

Orchestrator: `src/ai/ttsCore.ts` (`createSpeaker`), wired to the device in `src/ai/speech.ts`.

On every play request:

1. **Cached clip** (imported offline pack first, then a stored Gemini clip) plays at once. No network request.
2. On a cold cache the remote Gemini request starts **in the background** (never awaited before local speech).
3. **Device voice** starts immediately: native Android TTS (`@capacitor-community/text-to-speech`) or a real `nl-NL` browser voice when present. In automatic mode this is the end of the path: no Gemini clip is fetched in the background, so a word does not change voice later.
4. No device voice: wait for the remote clip and play it.
5. No device voice and remote fails: silent timing as the last resort, so the UI never hangs.

**Voice selection (Settings → Pronunciation & voice):** the user can pick the system Dutch voice, any Dutch device voice listed by the phone/browser, or a Gemini voice (Kore or Puck).
- Device voice: all speech uses the chosen device voice (`deviceVoice` stores the Android voice name or browser `voiceURI`; Android passes the voice index to `TextToSpeech.speak`). Saved Gemini clips are not played.
- Gemini voice A/B: all speech uses the selected Gemini voice. The app plays the saved clip for that voice, or fetches it and waits; the device voice is used only when there is no key, quota is exhausted, or the fetch fails. Dialogue speaker B keeps the second voice only when Kore is the narrator; Puck is used for all lines when selected.
- Automatic: imported offline pack clip first (for karaoke lines), then device voice, then Gemini when no device voice exists.
- `prefetchSpeech` fills Gemini clips only when a Gemini voice is selected, or in automatic mode on a device with no Dutch voice.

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

- **Concept checks** (`VisualConceptCard`): a wrong pick explains why the chosen option is wrong and gives the correct option (from the concept's `explanation`). The missed concept is queued and comes back at the end of the concept stage (up to two retries), not at once.
- **Deferred mistakes:** in every lesson question (reading, listening, dictation, minimal pairs, evidence, cloze, concept checks, word-order sentence, translations, Blitz cards), a wrong answer moves to the next item and is queued to the end of that stage. Each missed item can come back up to two times, except the word-order sentence, which comes back once after the translations. The wrong-answer drawer says it comes back later. Queue movement uses one shared helper (`src/components/session/deferredQueue.ts`). Nothing repeats immediately.
- **Reading**: cloze wrong answers show the whole sentence with the gap; evidence questions can require **several sentences** (Day 4: both questions in the passage). Partial picks stay green until all answer sentences are found.
- **Listening**: transcript and EN translation stay hidden until the first play; 0.75x control; dictation ignores case/punctuation but checks spelling and explains word count on retries; minimal pairs say which word was heard.
- **Writing translations**: offline accepts any listed alternative, small typos, and the same words in another valid order (`sameWordBag`). With an AI key, the AI may accept other valid formulations, but its grade is validated (empty correction or error tags are rejected; the correction must be close to a valid sample).
- **Free writing**: offline checker fixes only deterministic mistakes and explains by category (zijn/hebben, V2 word order, omdat-clause, de/het, adjective, modal, perfectum, niet/geen). Result shows correction-type chips (label + category: word order, conjugation, article, spelling, vocabulary, naturalness) and says that a different but correct wording is not an error. The AI prompt requires accepting valid alternatives and not flagging style variants as errors.
- **Speaking (boss)**: missions are evaluated on the **current** reply only (`src/engines/speakingEvaluator.ts`). Offline: keyword meaning must appear in this reply, the reply needs at least two words (or a full question), and a clear grammar error blocks completion and shows the corrected form. With an AI key the roleplay reply also returns `missionDone` per mission plus a tip; the AI result is used only when well-formed and the reply passes the local grammar/length check. Old turns never complete a mission. No pronunciation accuracy is claimed.

## 4. Vocabulary and FSRS

- Blitz queue: due cards first, then new lemmas up to 35 non-cognate and 50 cognate per day. The non-cognate cap is adaptive: it drops to 30, 25 or 15 new words when more than 30, 50 or 80 reviews are due (`adaptiveNonCognateCap`). Up to 3 slots are kept for phrase cards from `phraseSources.ts` (shadowing, translation answers, recall samples), each with a real English translation on the back; they count against the cognate cap and also fill any other free slots. Seed lemmas exist in the database but count as known only after a review (`reps > 0`). The active-word goal is 3,000. Insights shows: total seeded words, cards introduced today (with caps), words reviewed at least once (active).
- Progress backup (`src/state/backup.ts`): Insights → Theme, cache & audio pack can export a JSON file with days, FSRS cards, phrases, mistakes and stats, and import it again. Provider keys are never in the file. Import validates the file first and replaces progress tables.
- All 90 lessons are fixed. `generateLesson` (`src/ai/providers.ts`) never calls an AI model: it returns the cached fixed lesson or `buildOfflineLesson(plan)`. Days 6–90 use shared kits (`src/curriculum/kits*.ts`) plus day-specific concept screens: every day 6–90 has at least one focus screen in `src/curriculum/dayFocus.ts` (merged into `DAY_EXTRAS` in `src/curriculum/dayExtras.ts`) that teaches its exact subtitle. Day 15 has its own A1 review kit (`review_a1`).
- Reading/listening packs for days 6–90 live in `src/curriculum/data/dayPacksPhase{1..4}.json` (one JSON file per phase). Exam days 87–90 have full-length reading (90+ words) and listening (45+ words) texts.
- Every day has a `PRONUNCIATION` card: minimal pairs rotate by phase. The minimal-pairs widget includes a record-and-compare step (MediaRecorder; no key needed). The practice bank has 52 minimal pairs and 16 word-order sentences.
- AI keys are used only for writing feedback, roleplay replies and TTS/Whisper, never for lesson content.
- Seeding preloads all 90 fixed lessons and deletes old cached lessons with other ids. FSRS scheduling data is untouched by curriculum edits; lesson cache version is `v6:day:N`.
- Seed pronunciation hints updated: `uu` = /yː/ (like French "tu"), `eu` = /øː/ (like French "peu", not "tu"), `ui` = /œy/ (no English equivalent), `oe` = /uː/, `ij` = /ɛi/.

## 5. Tests and checks

- `npm test` → Vitest (`ttsCore`, keys/settings, offline writing, speaking evaluator, session progress, backup export/import, Days 1–5 authored lessons, Days 6–90 fixed lessons: structure, answer keys, token order, recall keywords, day-specific focus concepts for every day, no duplicate/empty contrast rows, no known bad hints, quality guards, and App smoke tests in jsdom without keys).
- `npm run typecheck` → `tsc --noEmit`.
- `npm run lint` → ESLint (`eslint.config.js`, TypeScript + React hooks rules).
- `npm run build` → production bundle (pages, lesson builder and curriculum load as separate chunks). Confirm the bundle has no key-like strings: `grep -rE "gsk_[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_-]{30,}|AQ\.Ab8" dist` should return nothing (the strings in `keys.ts` / `Settings.tsx` are placeholders for validation only).
- `npm run check` → lint, typecheck, tests and build in one command.
- CI: `.github/workflows/ci.yml` runs lint, typecheck, tests and build on pushes and pull requests to `main`.

## 6. Known limitations

- Tap-to-first-audio latency is covered by unit tests (fake clock) and Settings shows the measured value on the device; a frame-accurate cold/warm measurement on a real Android phone has not been recorded here. Android emulator (Pixel 6, Google TTS nl-NL) was used.
- Browser Dutch voice availability depends on the OS/browser; Windows/Linux desktops often have none, so they use remote Gemini (needs a key) or silent timing.
- The web app cannot protect a stored key from the device owner; prefer session-only storage on shared computers.
- Previously bundled keys were exposed in the repo history; they must be revoked/rotated with Google and Groq. History was not rewritten.
- Offline writing feedback is rule-based and limited to the patterns in `src/ai/offline.ts`; it does not catch every error and never claims to.
- AI-based grading/speaking evaluation requires a user key and was tested with mocks/offline logic, not against a live provider with a valid quota key.
- UI smoke tests cover the no-key path (home, arcade, settings) in jsdom; full lesson flows, pronunciation recordings and Android TTS are not covered by automated tests.
- The 90-day volume (3,000 active words plus grammar) is very ambitious for 1 hour per day; the adaptive new-word cap reduces load on days with many reviews.
