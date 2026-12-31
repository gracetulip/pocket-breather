# Pocket Breather

A calm, offline-ready Progressive Web App that gives you legal permission to step away for a minute without turning rest into a tracked habit or KPI. Built with **React**, **TypeScript**, **Vite**, and **`vite-plugin-pwa`** (Workbox).

## Features (P0)

- **Five Fatigue States**: `Brain Fog`, `A Bit Lonely`, `Bored / Flat`, `Do Nothing`, and `Low Battery`, each with pastel milk-candy palettes and inline SVG Cozy Doodles.
- **Two-Layer Draw & Guardrails**: 1-tap Draw onto a single Break Card with a calm duration badge (e.g. `45s`), **Skip** up to twice per **Draw** before an unconditional `Do Nothing` **Free Pass Fallback**, mid-**Draw** state switching, and a history-free per-state **Shuffle Bag**.
- **Slow Dissolve**: Every **Break Card** dissolves softly back to the **Fatigue State** selector once its duration elapses (with silent early return via `Esc` or tapping the `Pocket Breather` title, and zero manual dismiss button clutter).
- **Low Battery Fade & Session Downgrade**: Scaled desaturation curve aligned to the card's duration and 5-minute **Session** tracking that downgrades 3rd+ consecutive `Low Battery` draws to calm pastel.
- **In-App Soft Cue**: Optional `20m` / `35m` / `Off` readiness cue shown only as a subtle edge glow and small badge—zero sound, modals, or OS Notification prompts.
- **Fast PWA Entry**: Installable manifest with 5 `/?state=<id>` shortcuts that launch straight into a freshly drawn **Break Card**.

## Scripts

- `npm run dev` — Start the Vite dev server with fast HMR (Service Worker disabled by default so HMR reloads stay clean).
- `npm run dev:pwa` — Start the Vite dev server with the development Service Worker enabled (`VITE_PWA_DEV=true`).
- `npm test` — Run the Vitest domain test suite.
- `npm run lint` — Lint with `oxlint`.
- `npm run build` — Type-check (`tsc -b`) and build the production bundle, `dist/manifest.webmanifest`, and Workbox Service Worker (`dist/sw.js`).
- `npm run preview:pwa` — Build and serve the production bundle locally to verify full Workbox precaching, offline caching, and PWA installability.

## Project Structure

- `vite.config.ts` — `VitePWA` manifest (`Pocket Breather`, 5 Fatigue State shortcuts), Workbox precaching & runtime caching rules, and opt-in dev SW configuration.
- `GLOSSARY.md` — Canonical domain vocabulary (`Fatigue State`, `Break Card`, `Draw`, `Skip`, `Dissolve`, `Free Pass Fallback`, `Session`, `Low Battery Downgrade`, `Shuffle Bag`, `Soft Cue`).
- `src/domain/` — Pure deterministic domain engine (seed deck, Shuffle Bag, Dissolve & Low Battery fade curves, Session tracking, Soft Cue, and deep-link URL parsing) with Vitest tests.
- `src/components/` — `CozyDoodle`, `SoftCueToggle`, and `PwaUpdatePrompt`.
- `src/hooks/` — `usePocketBreather`, `useBreakCardLifecycle`, `useSoftCue`, and `useInstallPrompt`.
