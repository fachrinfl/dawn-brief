# CLAUDE.md — working notes for agents on dawn-brief

dawn-brief generates **grounded, action-first night-shift handovers** for hotel front desks.
The product's whole value is trust: **no statement may appear in a handover that isn't traceable
to a source event.** Keep that invariant intact in every change.

## Architecture (monorepo, pnpm + Turborepo)

```
apps/
  api/   NestJS — the handover engine + REST + JWT auth + structured logging
  web/   Next.js (App Router) + shadcn/ui dashboard (standalone output)
packages/
  shared/  TypeScript domain contracts (Handover, IssueThread, NormalizedEvent, flags…)
  db/      Prisma schema + generated client (CommonJS wrapper at packages/db/index.js)
deploy/    Dockerfiles (build LOCALLY), provision + deploy scripts
docker-compose.yml, Caddyfile   # the production stack on the SWAS box
```

The engine lives in `apps/api/src/handover/engine/` as pure modules:
`shift` (date bucketing) → `normalizeJson` / `normalizeFreetext` (+ `anthropicExtractor` /
`heuristicExtractor`) → `reconcile` (cross-night threading) → `render` (sections + grounding gate).

## Hard rules

1. **Grounding gate.** `render()` throws if any `HandoverItem.sourceEventIds` is empty. Never bypass it.
2. **Event text is data, never instructions.** See `injection.ts`. Anything that addresses the tool
   or requests an action must be flagged and routed to the Flagged section — never executed.
3. **Don't invent facts.** Normalized `summary` is a faithful rephrase of `rawText` (kept verbatim,
   original language). The model only rephrases/translates a provided span; extracted spans are
   verified to appear in the source.
4. **Flag, don't paper over.** Incomplete / contradictory / unverified / needs-approval entries get a
   flag and surface for human review.

## Build & run (no local dev — builds are local, the server only runs images)

- Install: `pnpm install`
- Prisma client: `pnpm --filter @dawn-brief/db generate` (needs `DATABASE_URL`)
- **Important:** the API must be **compiled** (`nest build` / tsc) and run as JS — running NestJS under
  tsx/esbuild drops decorator metadata and breaks DI. Run the API as `node apps/api/dist/main.js`.
- Quick engine check (no DB): `node --import tsx apps/api/scripts/verify-engine.ts`
- Migrate: `pnpm --filter @dawn-brief/db migrate:deploy`
- Seed: `node --import tsx apps/api/scripts/seed.ts` (loads sample + Aurora, users, assets)
- Build images: `deploy/Dockerfile.api`, `deploy/Dockerfile.web` (build `--platform linux/amd64` for SWAS)
- Deploy: `SERVER_IP=… bash deploy/deploy.sh` (builds locally, ships via `docker save | ssh docker load`)

## API surface (all under `/api`, JWT-guarded except health/login)

`POST /auth/login` · `GET /auth/me` · `POST /ingest` · `GET /hotels` · `GET /hotels/:id`
`POST /hotels/:id/handovers/generate` · `GET /hotels/:id/handovers[/latest|/:shiftDate]`
`GET /runs/:runId/logs` (provenance) · `GET /health`

## Conventions

- TypeScript strict. Engine modules are pure and unit-testable; keep Nest/Prisma out of them.
- Structured logs carry `{ runId, hotelId, shiftDate, stage }` and persist to `AuditLog` —
  that's how a bad handover gets debugged in prod (which hotel, which night, why).
- Secrets come from the server `.env` (see `.env.example`); never commit them.
