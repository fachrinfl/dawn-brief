# 030 — Monorepo scaffold  ·  STATUS: TODO

```
dawn-brief/
  apps/
    api/        NestJS — handover engine + REST + auth + logging
    web/        Next.js (App Router) + shadcn/ui dashboard
  packages/
    db/         Prisma schema, client, migrations, seed
    shared/     shared TS types (HandoverDTO, EventDTO, etc.)
  docker-compose.yml
  turbo.json, pnpm-workspace.yaml, package.json
```

## Steps
- [ ] Init git repo at project root (currently not a repo)
- [ ] pnpm workspace + Turborepo
- [ ] Scaffold NestJS in apps/api
- [ ] Scaffold Next.js + Tailwind + shadcn/ui in apps/web (init full component set)
- [ ] packages/db (Prisma) + packages/shared
- [ ] Dockerfiles for api and web
- [ ] Commit history kept granular (brief asks: don't squash)
</content>
