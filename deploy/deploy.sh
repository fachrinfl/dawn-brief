#!/usr/bin/env bash
# Build images LOCALLY (linux/amd64), ship to the SWAS box, run the stack.
# The server NEVER builds — it only loads pre-built images and runs compose.
#
#   SERVER_IP=1.2.3.4 [SSH_KEY=~/.ssh/dawn-brief-swas] bash deploy/deploy.sh
set -euo pipefail

SERVER_IP="${SERVER_IP:?set SERVER_IP=<swas public ip>}"
SSH_KEY="${SSH_KEY:-$HOME/.ssh/dawn-brief-swas}"
REMOTE="root@${SERVER_IP}"
REMOTE_DIR=/opt/dawn-brief
API_DOMAIN="${API_DOMAIN:-api.dawn-brief.xyz}"
SSH="ssh -i ${SSH_KEY} -o StrictHostKeyChecking=accept-new ${REMOTE}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "==> Building images locally (linux/amd64)…"
docker build --platform linux/amd64 -f "$ROOT/deploy/Dockerfile.api" -t dawn-brief/api:latest "$ROOT"
docker build --platform linux/amd64 \
  --build-arg NEXT_PUBLIC_API_URL="https://${API_DOMAIN}/api" \
  -f "$ROOT/deploy/Dockerfile.web" -t dawn-brief/web:latest "$ROOT"

echo "==> Shipping images (docker save | ssh docker load)…"
docker save dawn-brief/api:latest dawn-brief/web:latest | gzip | ${SSH} 'gunzip | docker load'

echo "==> Syncing compose + Caddyfile + .env…"
${SSH} "mkdir -p ${REMOTE_DIR}"
scp -i "${SSH_KEY}" "$ROOT/docker-compose.yml" "$ROOT/Caddyfile" "${REMOTE}:${REMOTE_DIR}/"
if [ -f "$ROOT/.env" ]; then
  scp -i "${SSH_KEY}" "$ROOT/.env" "${REMOTE}:${REMOTE_DIR}/.env"
else
  echo "   (no local .env — ensure ${REMOTE_DIR}/.env exists on the server; see .env.example)"
fi

echo "==> Bringing up data services…"
${SSH} "cd ${REMOTE_DIR} && docker compose up -d postgres minio"

echo "==> Migrate + seed + upload assets (inside the api image)…"
${SSH} "cd ${REMOTE_DIR} && docker compose run --rm api pnpm --filter @dawn-brief/db migrate:deploy"
${SSH} "cd ${REMOTE_DIR} && docker compose run --rm --workdir /app/apps/api api npx tsx scripts/seed.ts"
${SSH} "cd ${REMOTE_DIR} && docker compose run --rm --workdir /app/apps/api api npx tsx scripts/upload-assets.ts"

echo "==> Starting full stack…"
${SSH} "cd ${REMOTE_DIR} && docker compose up -d"
${SSH} "cd ${REMOTE_DIR} && docker compose ps"

echo ""
echo "Done. Once DNS resolves, Caddy will issue TLS automatically. Smoke test:"
echo "  curl https://${API_DOMAIN}/api/health"
