# 020 — Server bootstrap  ·  STATUS: TODO

Prepare the ECS box to host the whole stack via Docker Compose.

## Steps
- [ ] SSH in as root with `~/.ssh/dawn-brief`
- [ ] Add 2 GB swap (4 GB RAM is tight for Next build + PG + MinIO)
- [ ] `apt update && upgrade`; install Docker Engine + compose plugin, git, ufw
- [ ] UFW: allow 22/80/443, deny rest
- [ ] Create `/opt/dawn-brief` working dir, clone/copy repo
- [ ] Write `.env` on server (DB creds, JWT secret, MinIO keys, domain) — never committed
- [ ] `docker-compose.yml`: postgres:16, minio, api, web, caddy
- [ ] Bring up postgres + minio first; verify health

## Outputs
- Confirm `docker ps` shows healthy postgres + minio
- Confirm swap active (`free -h`)
</content>
