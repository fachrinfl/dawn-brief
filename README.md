# dawn-brief

Automated, **grounded, action-first night-shift handovers** for hotel front desks.

A night shift ends at 7am and the morning manager needs to know — within 60 seconds — what's on fire,
what's pending, and what's just FYI. dawn-brief ingests a hotel's overnight events (structured JSON
**and** free-text relief-staff logs, in any language), reconciles issues **across nights**, and produces
a handover where **every statement traces back to a source event**.

> See [DECISIONS.md](DECISIONS.md) for the design rationale and [CLAUDE.md](CLAUDE.md) for architecture.

## Stack

| Layer | Choice |
|---|---|
| Monorepo | pnpm + Turborepo |
| API | NestJS — handover engine, JWT auth, pino structured logs + AuditLog provenance |
| Dashboard | Next.js (App Router) + shadcn/ui (standalone build) |
| DB | PostgreSQL 16 + Prisma |
| Object store | MinIO (S3-compatible) — hotel photos |
| TLS / proxy | Caddy (automatic Let's Encrypt) |
| Host | Alibaba Cloud Simple Application Server (Jakarta), Docker Compose |

## Repo layout

```
apps/api    NestJS API + engine (src/handover/engine)
apps/web    Next.js + shadcn dashboard
packages/shared   domain types     packages/db   Prisma schema + client + seed-data
deploy/     Dockerfiles (build local), provision-swas.sh, deploy.sh
docs/       NAMECHEAP-DNS.md        tasks-ticket/  build plan & status
```

## Try the engine in 30 seconds (no infra)

```bash
pnpm install
node --import tsx apps/api/scripts/verify-engine.ts   # runs the pipeline on the sample data, prints a grounded handover
```

## Deploy (build local → ship to server)

```bash
# 1. (one-time) provision the server — requires Alibaba account balance
bash deploy/provision-swas.sh
# 2. point Namecheap DNS at the server IP — see docs/NAMECHEAP-DNS.md
# 3. create the server-side .env from .env.example, then:
SERVER_IP=<ip> bash deploy/deploy.sh        # builds amd64 images locally, ships, migrates, seeds
```

The server only ever runs `docker compose up` — **all builds happen locally** and ship as images
via `docker save | ssh docker load`. This keeps the 1 GB box for runtime only.

## Sample curl (once deployed)

```bash
# login
TOKEN=$(curl -s -X POST https://api.dawn-brief.xyz/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@dawn-brief.xyz","password":"dawnbrief-admin"}' | jq -r .token)

# the latest grounded handover for the sample hotel
curl -s https://api.dawn-brief.xyz/api/hotels/lumen-sg/handovers/latest \
  -H "Authorization: Bearer $TOKEN" | jq

# regenerate for a specific morning
curl -s -X POST https://api.dawn-brief.xyz/api/hotels/lumen-sg/handovers/generate \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"shiftDate":"2026-05-30"}' | jq .headline
```

## Seeded logins

| email | password | role |
|---|---|---|
| admin@dawn-brief.xyz | dawnbrief-admin | admin |
| manager@dawn-brief.xyz | dawnbrief-manager | manager |

(Change these for any real deployment.)

## Status

Engine, API, dashboard, DB, MinIO uploader, and both Docker images are **built and verified locally**.
Deployment to the SWAS box is pending one thing: the Alibaba account needs a balance top-up (SWAS is
prepaid-only). See `tasks-ticket/010-infra-provisioning.md`.
