# 090 — Deploy, TLS, curl verification  ·  STATUS: DONE (live)

## Steps
- [ ] docker compose up full stack on ECS
- [ ] Caddy reverse proxy: app.dawn-brief.xyz → web, api.dawn-brief.xyz → api, s3.dawn-brief.xyz → minio
- [ ] Caddy obtains Let's Encrypt certs once DNS points at the box
- [ ] Run Prisma migrate + seed on server
- [ ] Smoke test:
  - [ ] `curl https://api.dawn-brief.xyz/health`
  - [ ] `curl -X POST https://api.dawn-brief.xyz/auth/login` → token
  - [ ] `curl https://api.dawn-brief.xyz/hotels/lumen-sg/handovers/latest` (authed) → grounded handover JSON
- [ ] Confirm dashboard loads over HTTPS and login works

## Outputs
- Deployed URLs + sample curl (for DECISIONS / submission)
</content>

## LIVE (2026-06-23)
- Dashboard: https://dawn-brief.xyz
- API: https://api.dawn-brief.xyz/api/health
- S3/photos: https://s3.dawn-brief.xyz
- SWAS Jakarta i=91e34655ace94354b6c0c5a1992aeb9d ip=8.215.71.201
- Logins: admin@dawn-brief.xyz / dawnbrief-admin · manager@dawn-brief.xyz / dawnbrief-manager
