# 100 — Docs & Namecheap DNS  ·  STATUS: TODO

## Namecheap (owner action — Advanced DNS for dawn-brief.xyz)
Current records: CNAME www→parkingpage.namecheap.com, URL Redirect @. These must be replaced.
- [ ] Delete the parking CNAME (www) and the URL Redirect (@)
- [ ] Add A records → ECS public IP:
  - `@`    A   <ECS_PUBLIC_IP>   (apex → optional landing/app)
  - `app`  A   <ECS_PUBLIC_IP>
  - `api`  A   <ECS_PUBLIC_IP>
  - `s3`   A   <ECS_PUBLIC_IP>
- [ ] TTL: Automatic (or 1 min while testing)
- [ ] Wait for propagation, then Caddy issues certs automatically

## Repo docs
- [ ] `CLAUDE.md` / `AGENTS.md` — how to run, architecture, conventions
- [ ] `DECISIONS.md` — built vs skipped, reconciliation approach, grounding & anti-hallucination,
      where AI helped/hurt, hours 3–6, one surprise
- [ ] README with deployed URL + sample curl

## Security
- [ ] ⚠️ Rotate the Alibaba AccessKey shared in chat; consider scoped RAM policy
</content>
