# Abyss Zero (أعماق الصفر)

Bilingual (Arabic default / English) deep-sea card-swiping survival game for phones.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- Game: `artifacts/abyss-zero` (frontend only; no API or database)
- Story data: `src/data/` (cards format documented at the top of `cards.js`); rules and saving: `src/game/`

## Architecture decisions

- Static and offline-capable: progress in localStorage, service worker in `public/sw.js`
- Flags prefixed `legacy:` carry across runs; others reset on death

## Product

Swipe cards to balance four resources; any bar at 0% or 100% ends the run with its own ending.

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

_Populate as you build — sharp edges, "always run X before Y" rules._

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
