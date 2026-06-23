# 040 — Data model & migrations  ·  STATUS: TODO

Prisma models (Postgres):

- **User** — id, email, passwordHash, name, role, createdAt
- **Hotel** — id, slug, name, rooms, timezone
- **RawSource** — id, hotelId, kind(`json`|`freetext`), receivedAt, payload(jsonb), ingestRunId
- **ShiftEvent** (normalized) — id, hotelId, sourceId, externalId, occurredAt, shiftDate, type, room, guest, description, rawStatus, lang, confidence, sourceRef(jsonb)
- **IssueThread** — id, hotelId, key(topic+room), title, category, firstSeenAt, lastSeenAt, state(`open`|`resolved`|`new`), severity, eventIds[]
- **Handover** — id, hotelId, shiftDate, generatedAt, status, summaryJson(jsonb), markdown, ingestRunId
- **AuditLog** — id, hotelId, shiftDate, runId, level, stage, message, contextJson — the "why" trail
- **Asset** — id, hotelId, key, bucket, url, alt (MinIO objects: hotel/room photos)

## Steps
- [ ] Define schema.prisma
- [ ] Migrate on server DB
- [ ] Generate client into packages/db
</content>
