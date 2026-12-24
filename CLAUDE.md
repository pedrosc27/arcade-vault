# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Arcade Vault: a platform for playing games online and competing for the highest score. The app is still the unmodified `create-next-app` starter (a single `/` route); no game, scoring, backend, or persistence code exists yet. The intended UI exists as a prototype in `references/templates/` (see below).

## Commands

```bash
npm run dev         # dev server at http://localhost:3000
npm run build       # production build, includes type checking
npm run start       # serve the production build
npm run lint        # ESLint (flat config, eslint-config-next)
npx tsc --noEmit    # type check only
```

No test runner is configured.

`npm run lint` currently fails with 10 errors, all in `references/templates/*.jsx` (globals such as `React` that ESLint cannot see). Use `npx eslint app` to check application code only.

## Spec-driven workflow

Features are designed with `/spec` and implemented with `/spec-impl`. These skills live in `.claude/skills/`, installed from `Klerith/fernando-skills` and tracked in `skills-lock.json`; update them with `npx skills@latest update -p`.

- `/spec` writes `specs/NN-slug.md` in the `Draft` state. The user, not Claude, marks a spec as `Approved`.
- `/spec-impl` only implements approved specs, one plan step at a time, on a `spec-NN-slug` branch by default. `specs/.spec-config.yml` controls branch creation and per-step commits.
- `specs/` does not exist until the first spec is written.

## UI prototype (`references/templates/`)

A standalone Spanish-language mockup of the whole product, for reference only: the app does not import it. `Arcade Vault.html` loads React 18 and Babel from a CDN, and the `.jsx` files share components through `window`, so port the design to App Router components instead of copying the files.

- `app.jsx` holds the hash-based router and the app state. Its screens are `biblioteca` (game library), `detalle` (game detail and leaderboard), `player`, `auth` and `salon` (hall of fame).
- `data.jsx` defines the game catalog, the categories and `seededScores`, which generates fake leaderboards.
- `styles.css` holds the neon/CRT theme: color and font tokens in `:root`, and game covers drawn in pure CSS (`cover-*` classes).
- Behavior is simulated: the player screen increments the score at random, login accepts anything, and `av_user` and `av_scores` live in `localStorage`. Saved scores are never read back into the leaderboards.

## Architecture

Next.js 16 App Router with React 19 and strict TypeScript. Routes live in the root `app/` directory (no `src/`), and `@/*` maps to the repository root.

Settings in `next.config.ts` that affect how code must be written:

- `cacheComponents: true`: caching is opt-in through `use cache`. Uncached or request-time data must be read inside a `<Suspense>` boundary. Client navigation hides previous routes with React `<Activity>` instead of unmounting them, so component state survives navigation while effects are cleaned up and recreated.
- `partialPrefetching: true`: links prefetch only the static parts of a route by default; a segment can override this with its `prefetch` export.
- Tailwind CSS 4 runs through the `@tailwindcss/turbopack` loader rule, so there is no PostCSS config. There is no `tailwind.config` either: theme tokens are defined in `app/globals.css` under `@theme inline`.

## Skills
Usa siempre /frontend-design para diseñar la interfaz del usuario.