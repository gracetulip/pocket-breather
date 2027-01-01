# One Minute Pause

A calm, offline-ready Nordic Progressive Web App that gives you legal permission to step away for a minute without turning rest into a tracked habit or KPI. Built with **React**, **TypeScript**, **Vite**, and **`vite-plugin-pwa`** (Workbox).

## Features (P0 + Nordic Redesign & Sensory Polish)

- **Five Fatigue States**: `Brain Fog`, `A Bit Lonely`, `Bored / Flat`, `Do Nothing`, and `Low Battery`, each with desaturated Nordic pastel tones and inline SVG Cozy Doodles.
- **Peripheral Time & Slow Dissolve**: Every **Break Card** displays a calm static duration badge (e.g. `~45s`) with a whisper-thin receding top hairline, then slowly dissolves over 2.5s into a two-second **Closure Moment** (*"You’re good to go."*) before the 5 states reappear.
- **Distraction-Free Draw & Guardrails**: 1-tap **Draw** onto a single **Break Card**, **Skip →** (or right-swipe) up to twice before an unconditional ultra-short `Do Nothing` **Free Pass Fallback**, quiet color-matched state chips above the card, silent early exit (`Esc` or top-left `← Home`), and a history-free per-state **Shuffle Bag**.
- **Low Battery Fade & Session Downgrade**: Scaled desaturation curve aligned to the card's duration and 5-minute **Session** tracking that downgrades 3rd+ consecutive `Low Battery` draws to calm pastel.
- **Quiet Preferences**: Optional in-app **Soft Cue** (`20m` / `35m` / `Off`), **Quiet at Desk** (`Desk Stealth` filter), **Show descriptions** toggle, and opt-in offline synthesized **Ending Cue** chime + soft haptic pulse—zero OS Notification prompts or tracking.
- **Time-of-Day Solidarity**: Calm, real-clock contextual whispers on `A Bit Lonely` cards (morning, afternoon, evening, late night) with zero fabricated live counts.
- **Fast PWA Entry**: Installable manifest with 5 `/?state=<id>` shortcuts that launch straight into a freshly drawn **Break Card**.

## Scripts

- `npm run dev` — Start the Vite dev server with fast HMR (Service Worker disabled by default so HMR reloads stay clean).
- `npm run dev:pwa` — Start the Vite dev server with the development Service Worker enabled (`VITE_PWA_DEV=true`).
- `npm test` — Run the Vitest domain test suite.
- `npm run lint` — Lint with `oxlint`.
- `npm run build` — Type-check (`tsc -b`) and build the production bundle, `dist/manifest.webmanifest`, and Workbox Service Worker (`dist/sw.js`).
- `npm run preview:pwa` — Build and serve the production bundle locally to verify full Workbox precaching, offline caching, and PWA installability.

## Project Structure

- `vite.config.ts` — `VitePWA` manifest (`One Minute Pause`, 5 Fatigue State shortcuts), Workbox precaching & runtime caching rules, and opt-in dev SW configuration.
- `GLOSSARY.md` — Canonical domain vocabulary (`Fatigue State`, `Break Card`, `Context Slice`, `Time-of-Day Solidarity`, `Draw`, `Skip`, `Dissolve`, `Closure Moment`, `Free Pass Fallback`, `Session`, `Low Battery Downgrade`, `Shuffle Bag`, `Soft Cue`, `Ending Cue`, `Quiet at Desk`).
- `src/domain/` — Pure deterministic domain engine (seed deck, Shuffle Bag, Dissolve & Low Battery fade curves, Session tracking, Soft Cue, Quiet Preferences, Time-of-Day Solidarity, and deep-link URL parsing) with Vitest tests.
- `src/components/` — `CozyDoodle`, `SoftCueToggle`, and `PwaUpdatePrompt`.
- `src/hooks/` — `usePocketBreather`, `useBreakCardLifecycle`, `useQuietPreferences`, `useSoftCue`, and `useInstallPrompt`.
- `src/utils/` — Offline synthesized Web Audio + soft haptic **Ending Cue** (`endingCueAudio.ts`).
