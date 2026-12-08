# Deploy guide: staging, sandbox payment, prod

Covers build steps 7, 8 and 10 of `docs/BUILD_BRIEF.md`: run the API and the storefront on the host, prove one real Midtrans sandbox payment end to end, then promote to prod.

Everything runs as the host user that owns the Podman secrets (`selfhost`), with rootless Podman and Quadlet units under `~/.config/containers/systemd/`. No `.env` files at any step.

| | Staging | Prod |
|---|---|---|
| Storefront | `shop-staging.consyclestudio.site` -> `127.0.0.1:3201` | `shop.consyclestudio.site` -> `127.0.0.1:3200` |
| API | `shop-api-staging.consyclestudio.site` -> `127.0.0.1:3101` | `shop-api.consyclestudio.site` -> `127.0.0.1:3100` |
| Database secret | `kp_database_url_staging` | `kp_database_url_prod` |

The prod ports are a suggestion; any free localhost ports work as long as the tunnel points at them.

## 0. Check the prerequisites

```bash
podman secret ls --format '{{.Name}}' | grep '^kp_'
```

Expect `kp_admin_api_key`, `kp_database_url_prod`, `kp_database_url_staging` and `kp_midtrans_server_key`. The database URLs must use `host.containers.internal:5432` as the host, because the API reaches Postgres from inside a container.

Work from a fresh clone of `develop`, so nothing from a dev checkout (built files, `node_modules`) ends up in an image:

```bash
git clone --branch develop https://github.com/Blackpossum/kandang-pring-farm.git ~/builds/kandang-pring-farm
cd ~/builds/kandang-pring-farm
```

## 1. Staging API

Skip the build and unit steps if the staging API from PR #8 is already running; just rebuild the image and restart (the image now includes the shared package).

```bash
podman build -f apps/api/Containerfile -t kandang-pring-api:staging .
cp apps/api/deploy/kandang-pring-api-staging.container ~/.config/containers/systemd/
systemctl --user daemon-reload
systemctl --user restart kandang-pring-api-staging
```

The container applies pending migrations on every start (`scripts/start.sh`), so no separate migrate step is needed.

**Seed the catalog once.** The runtime image has no `tsx`, so the seed runs in a throwaway Node container from the clone. The database secret is mounted into it, so the URL is never typed, printed or stored in a file. The seed upserts by SKU and never resets stock, so running it again is safe.

```bash
podman run --rm \
  --secret kp_database_url_staging,type=mount,target=kp_database_url \
  -v "$PWD":/repo:Z -w /repo \
  docker.io/library/node:24-bookworm-slim \
  sh -c 'corepack enable && pnpm install --frozen-lockfile --filter @kandang-pring/api... && pnpm build:shared && pnpm --filter @kandang-pring/api exec prisma generate && pnpm --filter @kandang-pring/api db:seed'
```

**Check it locally:**

```bash
curl -s http://127.0.0.1:3101/health
curl -s http://127.0.0.1:3101/products | head -c 300; echo
```

Expect a healthy status and a JSON list of products.

## 2. Staging storefront (step 10)

Vite bakes the API URL into the bundle, so the image is built per environment:

```bash
podman build -f apps/web/Containerfile \
  --build-arg VITE_API_URL=https://shop-api-staging.consyclestudio.site \
  -t kandang-pring-web:staging .
cp apps/web/deploy/kandang-pring-web-staging.container ~/.config/containers/systemd/
systemctl --user daemon-reload
systemctl --user start kandang-pring-web-staging
```

`API_ORIGIN` in the unit must equal the `VITE_API_URL` used for the build; it becomes the only host in the page's Content-Security-Policy `connect-src`.

**Check it locally:**

```bash
curl -sI http://127.0.0.1:3201/ | grep -iE 'content-security|cache-control'
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:3201/pesanan/KP-20260101-0001
```

Expect the CSP header naming the staging API, `no-cache` on the page, and `200` for the deep link (the SPA fallback).

## 3. Cloudflare

1. **Tunnel routes.** In the tunnel that already serves the platform, add public hostnames:
   - `shop-staging.consyclestudio.site` -> `http://127.0.0.1:3201`
   - `shop-api-staging.consyclestudio.site` -> `http://127.0.0.1:3101` (skip if it exists)
2. **No Access policy** on these hostnames: buyers and Midtrans must reach them without logging in.
3. **WAF skip rule** for the webhook, so bot protection never challenges Midtrans:
   - Expression: `(http.host in {"shop-api-staging.consyclestudio.site" "shop-api.consyclestudio.site"} and http.request.uri.path eq "/payments/midtrans/notification" and http.request.method eq "POST")`
   - Action: Skip, with the bot fight / super bot fight and managed rules options ticked.

   The skip is safe because the API checks the Midtrans signature and re-checks the status with Midtrans before it trusts a notification.

**Check from outside:**

```bash
curl -s https://shop-api-staging.consyclestudio.site/health
curl -sI https://shop-staging.consyclestudio.site/ | head -1
```

Then open `https://shop-api-staging.consyclestudio.site/docs` in a browser: Swagger should load.

## 4. One real sandbox payment (step 8)

1. **Notification URL.** Midtrans sandbox dashboard, Settings > Configuration > Payment Notification URL:
   `https://shop-api-staging.consyclestudio.site/payments/midtrans/notification`
   (Sandbox has a single URL, so it points at staging while you test and at prod after the release, see section 5.)
2. **Buy.** Open `https://shop-staging.consyclestudio.site`, add a product to the cart, go to checkout, fill in a name and a phone such as `081234567890`, and press pay. You land on the Midtrans Snap page.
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

## 5. Promote to prod

Only after step 4 passes on staging.

1. **Merge `develop` into `main`** through the open `develop` -> `main` PR.
2. **Tag the release** from `main`:

   ```bash
   git checkout main && git pull --ff-only
   git tag -s v0.1.0 -m "v0.1.0: first public release"
   git push origin v0.1.0
   ```

3. **Build prod images** from the tag (sign them if the platform's release flow does):

   ```bash
   git checkout v0.1.0
   podman build -f apps/api/Containerfile -t kandang-pring-api:v0.1.0 .
   podman build -f apps/web/Containerfile \
     --build-arg VITE_API_URL=https://shop-api.consyclestudio.site \
     -t kandang-pring-web:v0.1.0 .
   ```

4. **Prod units.** Copy both staging units under `-prod` names and change, in each:
   - API (`kandang-pring-api-prod.container`): `Image=localhost/kandang-pring-api:v0.1.0`, `ContainerName=kandang-pring-api-prod`, `WEB_BASE_URL` and `CORS_ORIGINS` to `https://shop.consyclestudio.site`, the database line to `Secret=kp_database_url_prod,type=mount,target=kp_database_url,uid=1000,mode=0400`, and `PublishPort=127.0.0.1:3100:3000`.
   - Web (`kandang-pring-web-prod.container`): `Image=localhost/kandang-pring-web:v0.1.0`, `ContainerName=kandang-pring-web-prod`, `API_ORIGIN=https://shop-api.consyclestudio.site`, and `PublishPort=127.0.0.1:3200:8080`.

   Then `systemctl --user daemon-reload` and start both.
5. **Seed prod** with the command from section 1, using `kp_database_url_prod` instead of `kp_database_url_staging`.
6. **Cloudflare:** tunnel routes for `shop.consyclestudio.site` -> `:3200` and `shop-api.consyclestudio.site` -> `:3100`. The WAF rule from section 3 already covers the prod host.
7. **Midtrans:** switch the Payment Notification URL to `https://shop-api.consyclestudio.site/payments/midtrans/notification`.
8. **Repeat the payment from section 4 on `https://shop.consyclestudio.site`.** This is the "done means" check in the brief.

## 6. After go-live

- **Health alert:** point the platform's Telegram check at `https://shop-api.consyclestudio.site/health` (and the staging one if you keep it running).
- **Keep the laptop awake and online** for the next few days, as the brief asks.
- **Rollback:** set `Image=` in the unit back to the previous tag and restart. Migrations only add, so an older API runs against a newer schema; if a release ever drops a column, say so in its notes.
