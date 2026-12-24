# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Arcade Vault: a platform for playing games online and competing for the highest score. The code is still the unmodified `create-next-app` starter (a single `/` route); no game, scoring, backend, or persistence code exists yet.

## Commands

```bash
npm run dev         # dev server at http://localhost:3000
npm run build       # production build, includes type checking
npm run start       # serve the production build
npm run lint        # ESLint (flat config, eslint-config-next)
npx tsc --noEmit    # type check only
```

No test runner is configured.

## Spec-driven workflow

Features are designed with `/spec` and implemented with `/spec-impl`. These skills are not in the repo; install them with `npx skills@latest add Klerith/fernando-skills`.

- `/spec` writes `specs/NN-slug.md` in the `Draft` state. The user, not Claude, marks a spec as `Approved`.
- `/spec-impl` only implements approved specs, one plan step at a time, on a `spec-NN-slug` branch by default. `specs/.spec-config.yml` controls branch creation and per-step commits.
- `specs/` does not exist until the first spec is written.

## Architecture

Next.js 16 App Router with React 19 and strict TypeScript. Routes live in the root `app/` directory (no `src/`), and `@/*` maps to the repository root.

Settings in `next.config.ts` that affect how code must be written:

- `cacheComponents: true`: caching is opt-in through `use cache`. Uncached or request-time data must be read inside a `<Suspense>` boundary. Client navigation hides previous routes with React `<Activity>` instead of unmounting them, so component state survives navigation while effects are cleaned up and recreated.
- `partialPrefetching: true`: links prefetch only the static parts of a route by default; a segment can override this with its `prefetch` export.
- Tailwind CSS 4 runs through the `@tailwindcss/turbopack` loader rule, so there is no PostCSS config. There is no `tailwind.config` either: theme tokens are defined in `app/globals.css` under `@theme inline`.
