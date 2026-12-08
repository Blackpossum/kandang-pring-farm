#!/bin/sh
# Deploys (or redeploys) Kandang Pring staging on the selfhost platform.
# Run as the selfhost user from the root of a fresh clone:
#   sh deploy/deploy-staging.sh
# Every step is safe to run again.
set -eu

UNITS="$HOME/.config/containers/systemd"
SITES="$HOME/.config/selfhost/caddy/sites"
API_URL="https://shop-api-staging.consyclestudio.site"
WEB_URL="https://shop-staging.consyclestudio.site"

step() { printf '\n== %s\n' "$1"; }

step "1/7 database in the platform postgres"
sh deploy/setup-database.sh staging

step "2/7 build images"
podman build -f apps/api/Containerfile -t kandang-pring-api:staging .
podman build -f apps/web/Containerfile --build-arg VITE_API_URL="$API_URL" \
  -t kandang-pring-web:staging .

step "3/7 install units, network and edge route"
install -m 644 deploy/kp-staging.network "$UNITS/"
install -m 644 apps/api/deploy/kandang-pring-api-staging.container "$UNITS/"
install -m 644 apps/web/deploy/kandang-pring-web-staging.container "$UNITS/"
install -m 644 deploy/kandang-pring.caddy "$SITES/kandang-pring.caddy"
# The edge Caddy must join the app network to reach the containers by name.
if ! grep -q '^Network=kp-staging.network' "$UNITS/caddy.container"; then
  sed -i '/^Network=hello.network$/a Network=kp-staging.network' "$UNITS/caddy.container"
fi
grep -q '^Network=kp-staging.network' "$UNITS/caddy.container" ||
  { echo "could not add kp-staging to caddy.container; add Network=kp-staging.network by hand" >&2; exit 1; }
systemctl --user daemon-reload

step "4/7 start the API (runs migrations on start)"
systemctl --user restart kandang-pring-api-staging
i=0
until podman healthcheck run kandang-pring-api-staging >/dev/null 2>&1; do
  i=$((i + 1))
  if [ "$i" -ge 30 ]; then
    echo "API not healthy after 60 s; last log lines:" >&2
    journalctl --user -u kandang-pring-api-staging -n 40 --no-pager >&2
    exit 1
  fi
  sleep 2
done
echo "API healthy."

step "5/7 seed the catalog (upsert, never resets stock)"
# A throwaway Node container: the runtime image has no tsx. It joins
# kp-staging for package downloads and the internal infra-staging for the
# database, and gets the URL as a mounted secret, never as text.
podman run --rm \
  --network kp-staging --network infra-staging \
  --secret kp_database_url_staging,type=mount,target=kp_database_url \
  -v "$PWD":/repo:Z -w /repo \
  docker.io/library/node:24-bookworm-slim \
  sh -c 'corepack enable && pnpm install --frozen-lockfile --filter @kandang-pring/api... && pnpm build:shared && pnpm --filter @kandang-pring/api exec prisma generate && pnpm --filter @kandang-pring/api db:seed'

step "6/7 start the storefront and reload the edge"
systemctl --user restart kandang-pring-web-staging
# Restart, not reload: joining a new network needs a new container.
systemctl --user restart caddy

step "7/7 smoke test through Cloudflare"
sleep 3
printf 'API health:  '; curl -s -m 10 "$API_URL/health"; echo
printf 'Products:    '; curl -s -m 10 "$API_URL/products" | head -c 120; echo
printf 'Storefront:  '; curl -s -m 10 -o /dev/null -w '%{http_code}\n' "$WEB_URL/"
printf 'Deep link:   '; curl -s -m 10 -o /dev/null -w '%{http_code}\n' "$WEB_URL/pesanan/KP-20260101-0001"
printf 'Web CSP:     '; curl -sI -m 10 "$WEB_URL/" | grep -i '^content-security-policy' | cut -c1-120
echo
echo "Done. Open $WEB_URL and $API_URL/docs"
