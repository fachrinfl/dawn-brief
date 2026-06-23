# 060 — Auth & structured logging  ·  STATUS: TODO

## Auth
- [ ] NestJS: email+password, bcrypt, JWT (access token)
- [ ] Guard all handover/ingest routes
- [ ] Seed admin user (creds surfaced to owner, not committed)
- [ ] Next.js login page (shadcn form) → stores token → protected dashboard

## Structured logging (debuggable in prod)
- [ ] pino JSON logs with required context on every ingest/generate: `hotelId`, `shiftDate`, `runId`, `stage`, `reason`
- [ ] Persist key decisions to AuditLog so a builder/AI can answer: which hotel, which night, why this line
- [ ] Expose `/runs/:id/logs` (auth) to inspect a handover's provenance
</content>
