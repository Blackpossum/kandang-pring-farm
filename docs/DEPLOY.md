# Deploy guide: staging, sandbox payment, prod

Covers build steps 7, 8 and 10 of `docs/BUILD_BRIEF.md` on the selfhost platform: run the API and the storefront, prove one real Midtrans sandbox payment end to end, then promote to prod.

Everything runs as the `selfhost` user, with rootless Podman and Quadlet units in `~/.config/containers/systemd/`. No `.env` files at any step.

Images are never built on the laptop. The platform's CI (`.github/workflows/deploy.yml`, calling `Blackpossum/selfhost-ci`) builds both images, scans them, signs them and publishes them; the laptop's Podman policy refuses any image without a valid signature.

| Event | What happens |
|---|---|
| Pull request | gitleaks, build, Trivy scan of both images; nothing published |
| Push to `develop` | also push, cosign sign, attach SBOM, move `:staging`; the laptop's `podman-auto-update` timer deploys it within 15 minutes and rolls back if it fails to start |
| Tag `vX.Y.Z` | the same signed digests are tagged `:prod` and `:vX.Y.Z`; the laptop deploys prod |

Images: `ghcr.io/blackpossum/kandang-pring-farm/api` and `.../web`. Both sit under the `kandang-pring-farm` namespace, so the one key that `selfhost-app` registers for that name covers both. The storefront image is the same for staging and prod: Caddy writes the `API_ORIGIN` env into `index.html` and the CSP at run time.

## How the platform routes a request

```
Cloudflare tunnel (*.consyclestudio.site)
  -> edge caddy :8080, picks the site by Host header
       sites: ~/.config/selfhost/caddy/sites/kandang-pring.caddy
  -> kandang-pring-web-staging:8080   (network kp-staging)
  -> kandang-pring-api-staging:3000   (network kp-staging)
       -> postgres:5432               (network infra-staging, internal)
```

- **No Cloudflare change per app.** The tunnel already sends every `*.consyclestudio.site` host to the edge Caddy; a host without a site file gets the "Apps coming soon" page.
- **No published ports.** Containers reach each other by name on Podman networks, like the `hello` apps.
- **Database in the platform `postgres` container.** The Fedora system Postgres listens only on 127.0.0.1, which containers on custom networks cannot reach (`pg_isready` from such a network got no response). The internal `infra-staging` network also keeps the database unreachable from anywhere but the API.
- **The site file does not `import sec`.** That snippet sets a one line CSP after the upstream answers, which would replace the storefront's full CSP. Each app sends its own security headers; the edge adds HSTS and `noindex` for staging.

| | Staging | Prod |
|---|---|---|
| Storefront | `shop-staging.consyclestudio.site` | `shop.consyclestudio.site` |
| API | `shop-api-staging.consyclestudio.site` | `shop-api.consyclestudio.site` |
| App network | `kp-staging` | `kp-prod` |
| Database | `kp_api_staging` on `infra-staging` | `kp_api_prod` on `infra` |
| Database secret | `kp_database_url_staging` | `kp_database_url_prod` |

## Files

| File | Installed to |
|---|---|
| `deploy/kp-staging.network` | `~/.config/containers/systemd/` |
| `apps/api/deploy/kandang-pring-api-staging.container` | `~/.config/containers/systemd/` |
| `apps/web/deploy/kandang-pring-web-staging.container` | `~/.config/containers/systemd/` |
| `deploy/kandang-pring.caddy` | `~/.config/selfhost/caddy/sites/` |
| `deploy/setup-database.sh` | run in place |
| `deploy/deploy-staging.sh` | run in place |

These are written by hand instead of with `selfhost-app add`, because that command assumes one image per app on port 8080 with `DATABASE_URL` in the environment. This app has two images and reads its secrets from files.

## Secrets

Podman secrets of the `selfhost` user, mounted as files under `/run/secrets/`. Values are typed at a hidden prompt, so they never land in shell history:

```bash
read -rs K && printf '%s' "$K" | podman secret create --replace <name> - && unset K
```

| Secret | Value | From |
|---|---|---|
| `kp_database_url_staging` / `_prod` | Postgres URL | written by `deploy/setup-database.sh` |
| `kp_midtrans_server_key` | Server Key, `SB-Mid-server-...` in sandbox | Midtrans dashboard > Settings > Access Keys > Generate server key |
| `kp_midtrans_signature_key` | Signature Secret Key | same page, the eye icon next to Signature Secret Key |
| `kp_admin_api_key` | any long random string | `head -c 32 /dev/urandom \| od -An -tx1 \| tr -d ' \n'` |

- **Two Midtrans keys since 28 October 2026.** Server keys authorize our calls (Snap, status API). Payment notifications are signed with the account's Signature Secret Key, which differs from the server key once a new server key is generated. A wrong signature key shows up as `INVALID_SIGNATURE` rejections and orders that never turn paid.
- **Server key permissions.** Each server key has its own permissions; it needs Snap and the transaction status API. A key that may not call Snap gets `403 Access denied`. Midtrans shows a server key only once, at creation: to change one, generate a new key, store it, restart the API, then revoke the old key.
- **Rotating the Signature Secret Key** without losing Midtrans retries: store the current value as `kp_midtrans_signature_key_previous` and mount it in the unit, regenerate in the dashboard and store the new value as `kp_midtrans_signature_key`, restart; remove the previous one once no notifications signed with it arrive.
- After changing a secret: `systemctl --user restart kandang-pring-api-staging` (the container is recreated and mounts the new value).

## 1. Deploy staging (steps 7 and 10)

**One time, in this order:**

1. **Signing key**, on the laptop as your own user (it asks for sudo):

   ```bash
   selfhost-app rotate-key kandang-pring-farm
   ```

   It creates the key pair, stores the private key and its password only as the `COSIGN_PRIVATE_KEY` / `COSIGN_PASSWORD` secrets of this repo, and registers the public key in the selfhost Podman policy for `ghcr.io/blackpossum/kandang-pring-farm`.
2. **Publish:** merge to `develop`. The `deploy` workflow pushes and signs `api:staging` and `web:staging`.
3. **Make both packages public** (GitHub > your profile > Packages > `kandang-pring-farm/api` and `kandang-pring-farm/web` > Package settings > Change visibility), like the `hello` image, so the laptop can pull without a login. Nothing secret is in either image.
4. **Set up the laptop**, as `selfhost`:

   ```bash
   git clone --branch develop https://github.com/Blackpossum/kandang-pring-farm.git ~/builds/kandang-pring-farm
   cd ~/builds/kandang-pring-farm
   sh deploy/deploy-staging.sh
   ```

The script runs seven steps and stops at the first failure. Every step is safe to run again.

1. **Database.** `setup-database.sh staging` creates the `kp_api_staging` role and database in the platform postgres and replaces the `kp_database_url_staging` secret with a URL pointing there. The password is generated in the script and goes only into Postgres and the secret; it is never printed.
2. **Images.** Pulls `api:staging` and `web:staging`; Podman refuses them unless the signature matches.
3. **Units.** Installs the network, both units and the site file, and adds `Network=kp-staging.network` to `caddy.container` so the edge can reach the app.
4. **API.** Starts it (migrations run on start) and waits up to 60 seconds for the health check; on failure it prints the last log lines.
5. **Seed.** Runs `node dist/seed.js` inside the API container. The seed upserts by SKU and never resets stock.
6. **Storefront and edge.** Starts the storefront and restarts the edge Caddy (a new network needs a new container; the `hello` sites are down for a second or two).
7. **Smoke test** through Cloudflare: API health, products, the storefront, a deep link and the storefront CSP.

Then open `https://shop-api-staging.consyclestudio.site/docs`: Swagger should load.

**After that, every push to `develop` deploys staging by itself.** `selfhost-app deploy-now` pulls at once instead of waiting up to 15 minutes. Re-run `deploy-staging.sh` only when the files in the table above change.

**If a step fails:**

```bash
journalctl --user -u kandang-pring-api-staging -n 50 --no-pager
journalctl --user -u kandang-pring-web-staging -n 50 --no-pager
journalctl --user -u caddy -n 50 --no-pager
```

## 2. Cloudflare webhook rule

Add a WAF skip rule so bot protection never challenges Midtrans:

- Expression: `(http.host in {"shop-api-staging.consyclestudio.site" "shop-api.consyclestudio.site"} and http.request.uri.path eq "/payments/midtrans/notification" and http.request.method eq "POST")`
- Action: Skip, with the bot fight / super bot fight and managed rules options ticked.

The skip is safe because the API checks the Midtrans signature and re-checks the status with Midtrans before it trusts a notification. No Access policy on any of the shop hostnames: buyers and Midtrans must reach them without logging in.

## 3. One real sandbox payment (step 8)

1. **Notification URL.** Midtrans sandbox dashboard, Settings > Configuration > Payment Notification URL:
   `https://shop-api-staging.consyclestudio.site/payments/midtrans/notification`
   (Sandbox has a single URL, so it points at staging while you test and at prod after the release.)
2. **Buy.** Open `https://shop-staging.consyclestudio.site`, add a product to the cart, check out with a name and a phone such as `081234567890`, and press pay. You land on the Midtrans Snap page.
3. **Pay with the simulator.** Pick one:
   - **Card:** `4811 1111 1111 1114`, any future expiry, CVV `123`, OTP `112233` (Midtrans' published sandbox test card).
   - **Virtual account:** choose BCA VA, copy the VA number, and pay it at `https://simulator.sandbox.midtrans.com` (Bank Transfer > BCA).
4. **Back on the shop.** Snap redirects to `/pesanan/KP-...`. Within about 5 seconds the order shows **Pembayaran diterima** with a **Dibayar** badge. The page never trusts the redirect's query string; the status comes from the API after the webhook.

**If it stays on "Menunggu pembayaran" (waiting for payment):**

```bash
journalctl --user -u kandang-pring-api-staging -n 50 --no-pager
```

- No notification line at all: the notification URL is wrong, or Cloudflare blocked the call (check Security > Events for the webhook path).
- `INVALID_SIGNATURE`: `kp_midtrans_signature_key` is not the account's current Signature Secret Key.
- `POST /orders 503`: the API log line `Midtrans POST .../snap/v1/transactions returned <status>: <reason>` says why; `403 Access denied` means the server key may not call Snap (see Secrets).

The admin endpoints show the order too (key from the `kp_admin_api_key` secret, sent as `x-api-key`; use Swagger's Authorize button so the key stays out of your shell history).

## 4. Promote to prod

Only after section 3 passes on staging.

1. **Merge `develop` into `main`** through the open `develop` -> `main` PR.
2. **Tag a commit that is on `develop`** (promote refuses a commit that never went through staging):

   ```bash
   git tag v0.1.0 <commit on develop>
   git push origin v0.1.0
   ```

   The `deploy` workflow verifies the signatures and tags the same digests `:prod` and `:v0.1.0`. No rebuild.
3. **Prod files.** Copy the staging files with `staging` replaced by `prod` in names, hostnames, secrets and image tags, plus:
   - API unit: `Network=kp-prod.network` and `Network=infra.network` (the prod database network), `Slice=selfhost-prod.slice`.
   - Web unit: `Network=kp-prod.network`, `Slice=selfhost-prod.slice`, `API_ORIGIN=https://shop-api.consyclestudio.site`.
   - Site file: add the two prod hosts without the `X-Robots-Tag` line.
   - `caddy.container`: add `Network=kp-prod.network`.
4. **Database:** `sh deploy/setup-database.sh prod`.
5. **Start** both prod units, seed with `podman exec kandang-pring-api-prod node dist/seed.js`, and restart `caddy`.
6. **Midtrans:** switch the Payment Notification URL to `https://shop-api.consyclestudio.site/payments/midtrans/notification`.
7. **Repeat the payment from section 3 on `https://shop.consyclestudio.site`.** This is the "done means" check in the brief.

A `deploy-prod.sh` can follow the staging script once staging has run for real.

## 5. After go-live

- **Health alert:** point the platform's Telegram check at `https://shop-api.consyclestudio.site/health`.
- **Keep the laptop awake and online** for the next few days, as the brief asks.
- **Rollback:** `podman auto-update` already rolls back an image that fails to start. To go back by hand, set `Image=` to the previous `:vX.Y.Z` tag and restart. Migrations only add (expand, then contract), so an older API runs against a newer schema.
- **Old databases:** `kp_api_staging` and `kp_api_prod` on the system Postgres are no longer used; drop them once prod runs on the platform postgres.
