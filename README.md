# Pocket Breather

A calm, offline-ready Progressive Web App that gives you legal permission to step away for a minute—without turning rest into a tracked habit or KPI.

## P0 Features

- **Five Fatigue States**: `Brain Fog`, `A Bit Lonely`, `Bored / Flat`, `Do Nothing`, and `Low Battery`, each with its own cream-paper & pastel palette and curated **Break Card** pool.
- **1-Tap Draw & Quietly Skip**: Draw a single 30–90 second **Break Card**, **Quietly Skip** up to twice per **Draw**, or land on an unconditional **Free Pass Fallback** from `Do Nothing`.
- **Shuffle Bag**: Per-**Fatigue State** unseen card rotation that avoids back-to-back repeats and refills silently without recording history.
- **Low Battery Fade & Downgrade**: Gentle 60-second desaturation and auto-archive (plus 5-minute Session Downgrade) for `Low Battery` cards, plus automatic **Low Battery Downgrade** on the 3rd+ consecutive `Low Battery` **Draw** in a **Session**.
- **Soft Cue**: Optional, non-intrusive visual readiness glow (20m or 35m cadence) with zero sounds, modals, or notifications—never locking **Draws**.
- **PWA Shortcuts & Deep Links**: Installable PWA with 5 manifest `shortcuts` (`/?state=brain_fog`, `/?state=a_bit_lonely`, `/?state=bored_flat`, `/?state=do_nothing`, `/?state=low_battery`) that immediately launch a **Draw** on boot and clean the URL via History API.

## Scripts

- `npm test` — Run the full Vitest unit & domain test suite.
- `npm run lint` — Lint with `oxlint`.
- `npm run build` — Type-check (`tsc -b`) and build the production bundle, `dist/manifest.webmanifest`, and Workbox Service Worker (`dist/sw.js`).
- `npm run preview:pwa` — Build and serve the production bundle locally to verify full Workbox precaching, offline caching, update checks, and PWA installability.
- `npm run dev` — Start the Vite dev server with fast HMR (Service Worker disabled by default).
- `npm run dev:pwa` — Start the Vite dev server with the development Service Worker enabled (`VITE_PWA_DEV=true`).
- `npm run preview` — Serve an existing `dist/` production build.

## Project Structure

- `GLOSSARY.md` — Canonical domain vocabulary (**Fatigue State**, **Break Card**, **Draw**, **Quietly Skip**, **Free Pass Fallback**, **Session**, **Low Battery Downgrade**, **Shuffle Bag**, **Soft Cue**).
- `src/domain/` — Pure domain logic and Vitest suites (`engine.ts`, `states.ts`, `seedDeck.ts`, `shuffleBag.ts`, `lowBattery.ts`, `softCue.ts`, `deepLink.ts`, `storage.ts`).
- `src/hooks/` — React hooks (`usePocketBreather.ts`, `useInstallPrompt.ts`, `useLowBatteryFade.ts`, `useSoftCue.ts`).
- `src/components/` — UI components (`CozyDoodle.tsx`, `SoftCueToggle.tsx`, `PwaUpdatePrompt.tsx`).
- `vite.config.ts` — `VitePWA` manifest (with 5 Fatigue State shortcuts), Workbox precaching & runtime caching rules.
- `public/` — Pocket Breather icons (`pwa-192x192.png`, `pwa-512x512.png`, `maskable-icon-512x512.png`, `apple-touch-icon.png`, `favicon.svg`, `favicon.ico`).
