#!/bin/bash
set -e

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"
SERVER="root@46.225.235.54"
SSH_KEY="$HOME/.ssh/id_ed25519_hetzner"
APP_DIR="/srv/universidade-ppm/app"

echo "=== Build ==="
cd "$PROJECT_DIR"
npm run build

echo "=== Deploy standalone ==="
rsync -az --delete -e "ssh -i $SSH_KEY -o StrictHostKeyChecking=no" \
  ".next/standalone/" "$SERVER:$APP_DIR/"

echo "=== Deploy static ==="
rsync -az --delete -e "ssh -i $SSH_KEY -o StrictHostKeyChecking=no" \
  ".next/static/" "$SERVER:$APP_DIR/.next/static/"

echo "=== Deploy public ==="
rsync -az --delete -e "ssh -i $SSH_KEY -o StrictHostKeyChecking=no" \
  "public/" "$SERVER:$APP_DIR/public/"

echo "=== Reiniciar ==="
ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$SERVER" \
  "cd /srv/universidade-ppm && pm2 restart universidade-ppm --update-env -- --env production"

sleep 3
echo "=== Status ==="
ssh -i "$SSH_KEY" -o StrictHostKeyChecking=no "$SERVER" \
  "pm2 list | grep universidade; curl -sf http://localhost:3000/ -o /dev/null -w 'HTTP %{http_code}\n'"
