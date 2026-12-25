# AGENTS.md

## What this is

CxE EMEA Offsite 2026 Step Tracker: mobile-friendly team step tracker. React 19 + TypeScript + Vite 8 + Tailwind 4, with optional Firebase 13 (Anonymous Auth + Firestore with persistent IndexedDB cache) for live leaderboards. With no Firebase env vars the app stays purely local.

## Commands

Requires Node 24.12+ (Firebase 13; built-in test runner needs >= 22.18 for TypeScript).

```bash
npm install
npm run dev        # Vite dev server on http://localhost:5173
npm run build      # vite build
npm run preview    # vite preview --host 0.0.0.0
npm run typecheck  # tsc --noEmit
npm test           # node --test tests/*.test.ts (no test deps)
```

There is no lint script. Firebase config lives in `src/firebase-config.ts`; leave its env vars empty to disable cloud sync.

## CI / Deploy

`.github/workflows/ci.yml`: `npm ci`, `npm run typecheck`, `npm test`, `npm run build`. No deploy workflow. Firebase project config/rules: `firebase.json`, `firestore.rules`.

## Architecture & pitfalls

- `src/store.ts` is React context + localStorage persistence; `src/lib/cloud-sync.ts` handles Firebase (offline buffering so drops don't lose steps). `src/data.ts` (team roster, challenges, seed copy) and `src/theme.ts` + CSS variables in `src/index.css` drive event branding.
- Pages are lazy-routed via `React.lazy` + `Suspense`; Vite manual chunks split `firebase` and `react`.
- Tests are pure-logic only (`tests/data.test.ts`, `tests/format.test.ts`) under Node's native TS runner — keep tested logic free of DOM/Firebase imports.
- Never commit real Firebase keys/credentials; Firebase web config is provided via env vars. `firestore.rules` is the security boundary for shared leaderboard data — review rule changes carefully.
- Motion collapses under `prefers-reduced-motion`; preserve that when adding animation.
