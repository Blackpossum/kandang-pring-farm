#!/bin/sh
# First-time setup of Kandang Pring staging on the selfhost platform. Run as
# the selfhost user from the root of a clone:
#   sh deploy/deploy-staging.sh
# Every step is safe to run again. Images are never built here: CI builds,
# scans and signs them (deploy.yml), and after this setup the platform's
# podman-auto-update timer deploys every new :staging on its own.
set -eu

UNITS="$HOME/.config/containers/systemd"
SITES="$HOME/.config/selfhost/caddy/sites"
IMAGE="ghcr.io/blackpossum/kandang-pring-farm"
API_URL="https://shop-api-staging.consyclestudio.site"
WEB_URL="https://shop-staging.consyclestudio.site"

step() { printf '\n== %s\n' "$1"; }

# Secrets the API refuses to start without (the database URL is step 1).
for secret in kp_midtrans_server_key kp_midtrans_signature_key kp_admin_api_key; do
  podman secret exists "$secret" ||
    { echo "missing Podman secret $secret: see 'Secrets' in docs/DEPLOY.md" >&2; exit 1; }
done

step "1/7 database in the platform postgres"
sh deploy/setup-database.sh staging

step "2/7 pull the signed images (Podman checks the signature)"
for app in api web; do
  podman pull -q "$IMAGE/$app:staging" >/dev/null ||
    { echo "no usable $IMAGE/$app:staging: has CI published it, and did 'selfhost-app rotate-key kandang-pring-farm' run?" >&2; exit 1; }
  echo "$app: signature OK"
done

step "3/7 install units, network and edge route"
install -m 644 deploy/kp-staging.network "$UNITS/"
install -m 644 apps/api/deploy/kandang-pring-api-staging.container "$UNITS/"
install -m 644 apps/web/deploy/kandang-pring-web-staging.container "$UNITS/"
install -m 644 deploy/kandang-pring.caddy "$SITES/kandang-pring.caddy"
# The edge Caddy must join the app network to reach the containers by name.
if ! grep -q '^Network=kp-staging.network' "$UNITS/caddy.container"; then
  sed -i '/^Network=edge.network$/a Network=kp-staging.network' "$UNITS/caddy.container"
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
# Runs inside the API container, which already has the database secret and
# the network; the compiled seed ships in the image.
podman exec kandang-pring-api-staging node dist/seed.js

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
