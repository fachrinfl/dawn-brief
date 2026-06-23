# dawn-brief — Task Tickets

Turning the Vouch night-shift-handover take-home (`test-candidate/`) into a real, deployed,
login-gated product with clear structured logs.

**Stack:** monorepo (pnpm + Turborepo) · NestJS API · Next.js + shadcn/ui dashboard · PostgreSQL · MinIO (S3) · Caddy (Let's Encrypt TLS)
**Infra:** Alibaba Cloud **Simple Application Server (SWAS)**, Jakarta (`ap-southeast-5`), single box, Docker Compose. No local dev — DB/MinIO/secrets/env live on the server; laptop is only a CI-style image build agent.
**Domain:** dawn-brief.xyz (Namecheap)

## Decisions locked
| Item | Choice | Why |
|---|---|---|
| Region | ap-southeast-5 (Jakarta) | Owner's other prod is here; lowest latency for owner |
| Server | SWAS `swas.s.c2m1s30b1.linux` (2 vCPU / 1 GB / 30 GB), $5/mo PrePaid | Owner's pick; runtime-only box |
| Build strategy | Build amd64 images off-box, `docker save`→`ssh`→`docker load` | 1 GB can't build Next.js; runtime fits easily |
| OS | Ubuntu 24.04 (image `3e8eea0c00a04ff0b34a3ad8f1df455a`) | LTS, Docker-friendly |
| ⚠️ Blocker | Account balance $0 — SWAS is prepaid-only | Owner must top up ~$15 before instance can be created |
| DB | PostgreSQL 16 (Docker) | Asked for; relational handover threads |
| Object store | MinIO (Docker) | S3-compatible, self-hosted, free |
| TLS | Caddy auto Let's Encrypt | Least-friction HTTPS |
| ORM | Prisma | Clean migrations + seed |
| Auth | Email+password, JWT (NestJS) | Simple login gate |

## Tickets
- [010 — Infra provisioning](010-infra-provisioning.md)
- [020 — Server bootstrap](020-server-bootstrap.md)
- [030 — Monorepo scaffold](030-monorepo-scaffold.md)
- [040 — Data model & migrations](040-data-model.md)
- [050 — Handover engine (ingest/reconcile/ground)](050-handover-engine.md)
- [060 — Auth & structured logging](060-auth-logging.md)
- [070 — Dashboard UI (shadcn)](070-dashboard-ui.md)
- [080 — Seed data & Unsplash→MinIO](080-seed-data.md)
- [090 — Deploy, TLS, curl verification](090-deploy-verify.md)
- [100 — Docs: DECISIONS.md, CLAUDE.md, Namecheap DNS](100-docs-dns.md)

## Status legend
`TODO` · `WIP` · `DONE` · `BLOCKED`
</content>
</invoke>
