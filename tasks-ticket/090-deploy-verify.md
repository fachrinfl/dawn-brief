# 090 — Deploy, TLS, curl verification  ·  STATUS: TODO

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
