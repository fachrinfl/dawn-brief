# 080 — Seed data & Unsplash→MinIO  ·  STATUS: TODO

## Seed
- [ ] Ingest `test-candidate/data/events.json` (Lumen Boutique Hotel, lumen-sg) verbatim
- [ ] Ingest `test-candidate/data/night-logs.md` verbatim (the free-text / multilingual night)
- [ ] Add 1–2 extra realistic hotels with their own week of events (different cities, types of incidents)
      so the product looks multi-tenant and "real across hundreds of hotels"
- [ ] Seed admin + a manager user
- [ ] Generate handovers for each available morning so the dashboard isn't empty

## Images
- [ ] Download a handful of hotel/room photos from Unsplash (source URLs recorded in Asset.alt/meta)
- [ ] Upload to MinIO bucket `dawn-brief-assets`, public-read for the dashboard
- [ ] Wire Asset rows → hotel cards
</content>
