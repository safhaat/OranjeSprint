# OranjeSprint — Architecture (current)

Dutch A0 → B1+ in 90 days. Personal, offline-first PWA with an optional Android wrapper
(Capacitor). This file describes what the code does now. For provider keys, TTS and grading
details, see `docs/tts-and-keys.md`. For the optional offline audio pack, see `docs/audio-pack.md`.

## 1. Product summary

- **Learner:** Egyptian Arabic (`ar-EG`) and C1 English. Word cards carry both an Arabic gloss
  and an English meaning. Grammar tips are in English.
- **Goal:** a fixed 90-day path, about 60 minutes per day, 4 phases, milestone bosses on days
  15, 35, 65 and 90, exam days 87–90.
- **Vocabulary goal:** 3,000 active words reviewed at least once (seeded words count only after a
  review). New-word caps: 35 non-cognate and 50 cognate per day. The non-cognate cap drops to
  30/25/15 when more than 30/50/80 reviews are due (`adaptiveNonCognateCap` in
  `src/engines/fsrsEngine.ts`). Up to 3 phrase slots are kept per day.
- **Works without keys:** all 90 lessons are fixed and built into the app. Offline writing
  checks, FSRS reviews, device TTS (browser or Android) and scripted roleplay work with no
  provider key. Keys are optional and user-owned (session-only by default).

## 2. Tech stack

| Layer | Choice |
|---|---|
| UI | React 19 + TypeScript + Vite 7 + Tailwind CSS + `motion` + `lucide-react` |
| PWA | `vite-plugin-pwa` (Workbox precache, auto-update), registered on web only |
| Android | Capacitor 7 wrapper; clears old service workers and caches on startup |
| Local data | Dexie (IndexedDB): days, lemmas, FSRS cards, lesson cache, audio blobs, phrases, mistakes |
| Scheduling | `ts-fsrs` (FSRS, request retention 0.9) |
| Validation | Zod (`src/ai/validator.ts`) for AI output only; fixed lessons are checked by tests |
| Tests | Vitest (unit + jsdom smoke tests), ESLint flat config, GitHub Actions CI |
| Optional AI | Gemini first, Groq fallback: writing feedback, roleplay reply, TTS, Whisper STT |

## 3. Screens and routing

`src/App.tsx` is the shell. Pages are lazy-loaded with `React.lazy`:

- **HomePath** (`/`): hero card for today, S-curve day path, phase banners, milestone chests.
- **DailySession** (overlay): the 5-stage lesson runner:
  1. FSRS Blitz (due cards + new words + phrase cards)
  2. Visual Spotlight (concept cards, max 7 per lesson, <=180 chars prose)
  3. Reading + Listening (tap-to-peek gloss, cloze/evidence checks, hidden transcripts,
     karaoke, dictation, minimal pairs)
  4. Writing (tile word order, translation with offline checker, free write)
  5. Speaking (echo shadowing, 3-second recall, boss roleplay with missions)
- **Arcade**: De/Het Rush, Verb Magnet, Phoneme Sniper.
- **SpeakSandbox**: free speaking practice and phrase log.
- **Insights**: progress, CEFR bands, mistake log, audio pack tools, progress backup, theme.
- **Settings**: provider cards (masked keys), storage policy, TTS status and voice picker (device voices, Gemini Kore/Puck, automatic).

Query `?tab=home|arcade|speak|insights` opens a tab from PWA shortcuts, then cleans the URL.

## 4. Curriculum

- `src/curriculum/curriculum90.ts`: 90 day plans (phase, CEFR, title, grammar tags, kit name).
- **Days 1–5:** hand-authored lessons in `src/curriculum/days/`.
- **Days 6–90:** built by `buildOfflineLesson` (`src/curriculum/fallbackLessons.ts`) from:
  - shared kits (`kits*.ts`) and `PhaseGate` checks on milestone days,
  - a day-specific focus concept for every day (`dayFocus.ts` + `dayExtras.ts`),
  - spaced retrieval cards built from earlier grammar tags (`retrieval.ts`),
  - a daily `PRONUNCIATION` card from `pronunciation.ts` (minimal pairs rotated by phase,
    plus a record-and-compare step in the minimal-pairs widget),
  - reading and listening texts from `src/curriculum/data/dayPacksPhase{1..4}.json`
    (one JSON file per phase) plus `dayGrowth*.ts`,
  - one boss with missions from `kits*.ts`.
- Exam days 87–90 have full-length reading (90+ words) and listening (45+ words) texts.
- `src/curriculum/glossary.ts` supplies English fallback translations for tap-to-peek.
- `src/curriculum/seedLemmas.ts` holds the word bank; `lemmaBanks*.ts` provide extra lemmas.
- Guards in `quality.test.ts`, `curriculum.test.ts` and `days.test.ts` check length, answer keys,
  token order, translations, unique check options, focus concepts and practice-bank size.

## 5. Data flow

1. `AppProvider` loads settings/stats, then seeds the database on demand
   (`import('../db/seed')`). Seeding preloads all 90 fixed lessons and refreshes stale rows.
2. `DailySession` loads a fixed lesson (cache or `buildOfflineLesson`) and runs the 5 stages.
3. `BlitzStage` builds the FSRS queue and grades cards; mistakes are queued as error cards.
4. Progress lives in IndexedDB. Insights can export/restore a JSON backup of days, cards,
   phrases, mistakes and stats. **Keys are never included** (`src/state/backup.ts`).

## 6. Audio and speech

- Playback order (see `docs/tts-and-keys.md`): imported pack clip / cached Gemini clip →
  device voice immediately → background Gemini TTS (cached next time) → silent timing.
- Speech-to-text: Groq Whisper with a key, browser `SpeechRecognition` without one, or typing.
- Pronunciation card and Phoneme Sniper use `speakDutch` / `speakWord` and a mouth-shape SVG.
- Offline edge-tts pack: request JSON file from Insights, convert on a PC with
  `pc-helper/sync.py`, import the pack JSON back (`src/ai/audioPack.ts`).

## 7. Repo layout

```text
src/
  App.tsx                  Lazy page shell, header, nav, overlays
  main.tsx                 SW registration (web), zoom block, speech warm-up
  pages/                   HomePath, DailySession, Arcade, SpeakSandbox, Insights, Settings
  components/
    ui/                    ChunkyButton, WordTile3D, LiquidProgressBar, FeedbackDrawer, Gloss, RecordCompare
    ast/                   VisualConceptCard, InteractiveSentence, KaraokeReader, MouthShapeSvg, SvgArcOverlay
    session/               Blitz, Spotlight, Input, Writing, Speaking stages + SpeakPractice, useVoiceInput
    games/                 DeHetRush, VerbMagnet, PhonemeSniper, DiffWriter
  curriculum/
    curriculum90.ts        90-day plan
    days/                  Authored days 1-5
    kits*.ts, kitTypes.ts  Shared lesson kits, minimal pairs, surgery pool
    dayFocus.ts            One focus concept for each day 6-90
    dayGrowth*.ts          Extra reading/listening per day
    dayPacks.ts + data/    Per-phase JSON reading/listening packs
    fallbackLessons.ts     Fixed lesson builder
    pronunciation.ts       Daily pronunciation card
    glossary.ts            Fallback translations
    seedLemmas.ts, lemmaBanks*.ts  Word bank
    *.test.ts              Curriculum guards
  ai/                      providers, validator, prompts, speech, ttsCore, audioPack, offline
  engines/                 fsrsEngine, speakingEvaluator, feedback
  state/                   AppContext, settings, keys, backup
  db/                      dexie.ts, seed.ts
  utils/                   date, text, AnimatedNumber, ToneRing, sessionProgress
docs/                      tts-and-keys.md, audio-pack.md
pc-helper/sync.py          edge-tts audio pack generator (optional, runs on a PC)
scripts/                   Icon and Android asset generators
```

## 8. Checks and CI

- `npm run lint` — ESLint (TypeScript + React hooks rules).
- `npm run typecheck` — `tsc --noEmit`.
- `npm run test` — Vitest (curriculum, quality guards, TTS core, keys, offline writing,
  speaking evaluator, backup, App smoke tests in jsdom with fake IndexedDB).
- `npm run build` — production bundle (code-split pages, PWA service worker).
- `npm run check` — runs all four.
- `.github/workflows/ci.yml` runs the same checks on pushes and pull requests to `main`.

## 9. Hosting and deploy

- Web deploy: Freebuff Sites (Cloudflare Worker serving static assets + SPA fallback). The
  built files are copied into `freebuff-sites-build/` (manifest + `worker.js` + `assets/`).
- Android: `npm run android:sync` then `npm run android:apk`; APK copies live in `releases/`.
