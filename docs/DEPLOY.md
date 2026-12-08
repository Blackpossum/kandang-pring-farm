# Deploy guide: staging, sandbox payment, prod

Covers build steps 7, 8 and 10 of `docs/BUILD_BRIEF.md` on the selfhost platform: run the API and the storefront, prove one real Midtrans sandbox payment end to end, then promote to prod.

Everything runs as the `selfhost` user, with rootless Podman and Quadlet units in `~/.config/containers/systemd/`. No `.env` files at any step.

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

## 1. Deploy staging (steps 7 and 10)

As `selfhost`, from a fresh clone so nothing from a dev checkout ends up in an image:

```bash
git clone --branch develop https://github.com/Blackpossum/kandang-pring-farm.git ~/builds/kandang-pring-farm
cd ~/builds/kandang-pring-farm
sh deploy/deploy-staging.sh
```

The script runs seven steps and stops at the first failure. Every step is safe to run again, so a redeploy is `git pull` and the same command.

1. **Database.** `setup-database.sh staging` creates the `kp_api_staging` role and database in the platform postgres and replaces the `kp_database_url_staging` secret with a URL pointing there. The password is generated in the script and goes only into Postgres and the secret; it is never printed. Once the secret points at the platform postgres, later runs change nothing.
2. **Images.** Builds `kandang-pring-api:staging` and `kandang-pring-web:staging` (the storefront bakes in the staging API URL).
3. **Units.** Installs the network, both units and the site file, and adds `Network=kp-staging.network` to `caddy.container` so the edge can reach the app.
4. **API.** Starts it (migrations run on start) and waits up to 60 seconds for the health check; on failure it prints the last log lines.
5. **Seed.** Runs the catalog seed in a throwaway Node container with the database secret mounted. The seed upserts by SKU and never resets stock.
6. **Storefront and edge.** Starts the storefront and restarts the edge Caddy (a new network needs a new container; the `hello` sites are down for a second or two).
7. **Smoke test** through Cloudflare: API health, products, the storefront, a deep link and the storefront CSP.

Then open `https://shop-api-staging.consyclestudio.site/docs`: Swagger should load.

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
   - **Card:** `4811 1111 1111 1114`, any future expiry, CVV `123`, OTP `112` (Midtrans' published sandbox test card).
   - **Virtual account:** choose BCA VA, copy the VA number, and pay it at `https://simulator.sandbox.midtrans.com` (Bank Transfer > BCA).
4. **Back on the shop.** Snap redirects to `/pesanan/KP-...`. Within about 5 seconds the order shows **Pembayaran diterima** with a **Dibayar** badge. The page never trusts the redirect's query string; the status comes from the API after the webhook.

**If it stays on "Menunggu pembayaran" (waiting for payment):**

```bash
journalctl --user -u kandang-pring-api-staging -n 50 --no-pager
```

- No notification line at all: the notification URL is wrong, or Cloudflare blocked the call (check Security > Events for the webhook path).
- `INVALID_SIGNATURE`: the server key secret does not match the sandbox account.

The admin endpoints show the order too (key from the `kp_admin_api_key` secret, sent as `x-api-key`; use Swagger's Authorize button so the key stays out of your shell history).

## 4. Promote to prod

Only after section 3 passes on staging.

1. **Merge `develop` into `main`** through the open `develop` -> `main` PR, then tag the release from `main`:

   ```bash
   git checkout main && git pull --ff-only
   git tag -s v0.1.0 -m "v0.1.0: first public release"
   git push origin v0.1.0
   ```

2. **Prod files.** Copy the staging files with `staging` replaced by `prod` in names, hostnames and secrets, plus:
   - API unit: `Network=kp-prod.network` and `Network=infra.network` (the prod database network), `Slice=selfhost-prod.slice`, image `kandang-pring-api:v0.1.0`.
   - Web unit: `Network=kp-prod.network`, `Slice=selfhost-prod.slice`, image `kandang-pring-web:v0.1.0`.
   - Site file: add the two prod hosts without the `X-Robots-Tag` line.
   - `caddy.container`: add `Network=kp-prod.network`.
3. **Database:** `sh deploy/setup-database.sh prod`.
4. **Images** from the tag:

   ```bash
   git checkout v0.1.0
   podman build -f apps/api/Containerfile -t kandang-pring-api:v0.1.0 .
   podman build -f apps/web/Containerfile \
     --build-arg VITE_API_URL=https://shop-api.consyclestudio.site \
     -t kandang-pring-web:v0.1.0 .
   ```

5. **Start** both prod units, seed with the command from step 5 of `deploy-staging.sh` (networks `kp-prod` and `infra`, secret `kp_database_url_prod`), and restart `caddy`.
6. **Midtrans:** switch the Payment Notification URL to `https://shop-api.consyclestudio.site/payments/midtrans/notification`.
7. **Repeat the payment from section 3 on `https://shop.consyclestudio.site`.** This is the "done means" check in the brief.

A `deploy-prod.sh` can follow the staging script once staging has run for real.

## 5. After go-live

- **Health alert:** point the platform's Telegram check at `https://shop-api.consyclestudio.site/health`.
- **Keep the laptop awake and online** for the next few days, as the brief asks.
- **Rollback:** set `Image=` in the unit back to the previous tag and restart. Migrations only add, so an older API runs against a newer schema; if a release ever drops a column, say so in its notes.
- **Old databases:** `kp_api_staging` and `kp_api_prod` on the system Postgres are no longer used; drop them once prod runs on the platform postgres.
