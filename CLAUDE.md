# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Arcade Vault: a platform for playing games online and competing for the highest score. The app is a visual mockup of the product, ported from the prototype in `references/templates/` (see below). No playable game or real scoring exists yet. The only backend is the contact form on `/about`, which emails the team through Resend; nothing is stored in a database. Leaderboards and home page figures are made up, and login accepts anything and only stores the user name in `localStorage` (`av_user`).

Routes:

- `/`: home page
- `/games`: game library, with search and category filter
- `/games/[id]`: game detail and leaderboard
- `/games/[id]/play`: player screen, still static
- `/hall-of-fame`: hall of fame
- `/about`: about page and contact form
- `/login`: access form; `/login?tab=up` opens the sign-up tab

UI components live in `components/`; the game catalog, the fake scores and the session live in `lib/`.

## Environment variables

The contact form (`app/about/actions.ts`) reads these on the server only. Copy `.env.example` to `.env.local` and fill them in; never give them the `NEXT_PUBLIC_` prefix.

- `RESEND_API_KEY`: Resend API key
- `CONTACT_FROM_EMAIL`: sender. `onboarding@resend.dev` only delivers to the email address of the Resend account
- `CONTACT_TO_EMAIL`: inbox that receives the messages

Without them the build still passes, but every message fails with the general error notice and the server logs the cause.

## Commands

```bash
npm run dev         # dev server at http://localhost:3000
npm run build       # production build, includes type checking
npm run start       # serve the production build
npm run lint        # ESLint (flat config, eslint-config-next)
npx tsc --noEmit    # type check only
```

No test runner is configured.

`npm run lint` currently fails with 18 errors, all in the `.jsx` files under `references/templates/` (globals such as `React` that ESLint cannot see). Use `npx eslint app components lib` to check application code only.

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
- `home-about/` is a later version of the prototype that adds the home page (`home.jsx`, ported to `/`) and an "Acerca de" page (`about.jsx`, ported to `/about`), with its own `nav.jsx` and `styles.css`.

## Architecture

Next.js 16 App Router with React 19 and strict TypeScript. Routes live in the root `app/` directory (no `src/`), and `@/*` maps to the repository root.

Settings in `next.config.ts` that affect how code must be written:

- `cacheComponents: true`: caching is opt-in through `use cache`. Uncached or request-time data must be read inside a `<Suspense>` boundary. Client navigation hides previous routes with React `<Activity>` instead of unmounting them, so component state survives navigation while effects are cleaned up and recreated.
- `partialPrefetching: true`: links prefetch only the static parts of a route by default; a segment can override this with its `prefetch` export.
- Tailwind CSS 4 runs through the `@tailwindcss/turbopack` loader rule, so there is no PostCSS config. There is no `tailwind.config` either: theme tokens are defined in `app/globals.css` under `@theme inline`.

## Skills
Usa siempre /frontend-design para diseñar la interfaz del usuario.