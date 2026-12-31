# PWA Starter

Offline-ready Progressive Web App development environment powered by **React**, **TypeScript**, **Vite**, and **`vite-plugin-pwa`** (Workbox).

## Scripts

- `npm run dev` — Start the Vite dev server with fast HMR (Service Worker disabled by default so HMR reloads stay clean).
- `npm run dev:pwa` — Start the Vite dev server with the development Service Worker enabled (`VITE_PWA_DEV=true`).
- `npm run build` — Type-check (`tsc -b`) and build the production bundle, `dist/manifest.webmanifest`, and Workbox Service Worker (`dist/sw.js`).
- `npm run preview:pwa` — Build and serve the production bundle locally to verify full Workbox precaching, offline caching, update checks, and PWA installability.
- `npm run preview` — Serve an existing `dist/` production build.
- `npm run lint` — Lint with `oxlint`.

## Project Structure

- `vite.config.ts` — `VitePWA` manifest, Workbox precaching & runtime caching rules, and opt-in dev SW configuration.
- `index.html` — PWA theme color, Apple touch icons, favicon links, and SEO metadata.
- `public/` — App icons (`pwa-192x192.png`, `pwa-512x512.png`, `maskable-icon-512x512.png`, `apple-touch-icon.png`, `favicon.svg`, `favicon.ico`).
- `src/components/PwaUpdatePrompt.tsx` — Prompt-based Service Worker lifecycle toast (`useRegisterSW` from `virtual:pwa-register/react`).
- `src/hooks/useInstallPrompt.ts` — Captures `beforeinstallprompt` and detects `display-mode: standalone`.
- `src/hooks/useOnlineStatus.ts` — Reactive `navigator.onLine` subscription via `useSyncExternalStore`.
