# Kandang Pring Farm: one-day build brief (API + storefront)

Brief for Claude Code. Goal: by tomorrow morning at the latest, a live Kandang Pring Farm shop: a public backend that shows e-commerce (catalog, cart, checkout, stock) and payment transaction handling (Midtrans sandbox, webhook, idempotency), plus a storefront built from the existing Google Stitch design. It is the proof project for The Loud Minority screening questions 2 and 3, and the hiring manager judges the finished product too.

Decision: this NestJS API becomes the real Kandang Pring backend (replacing the earlier Go plan). Repo: one monorepo `Blackpossum/kandang-pring-farm`, local master directory `software_development/kandang-pring-farm`.

## 0. Monorepo layout

```
kandang-pring-farm/
├── apps/
│   ├── api/        NestJS + Prisma (sections 2 to 7)
│   └── web/        React + Vite storefront (section 12)
├── packages/
│   └── shared/     shared TS types: ProductDto, OrderDto, OrderStatus
├── pnpm-workspace.yaml
└── README.md
```

pnpm workspaces, one CI workflow with two image builds (api, web), each deployed separately on the platform.

Erwin writes the code himself with Claude Code as pair and reviewer. Every part must be something he can explain in an interview.

---

## 0.1 Engineering principles (apply to API and web)

Code is read by humans first. Every choice favors clarity, simplicity, concision, maintainability, consistency and modularity over cleverness.

API (NestJS):

- Feature modules, one per domain: `products`, `orders`, `payments`, `webhooks`, `admin`, plus `common` (guards, filters, pipes) and `config` (secrets and non-secret settings). `orders` depends on `payments` (Snap at checkout); `webhooks` depends on both, which keeps the graph free of cycles. No cross-module reaching into another module's repository; modules talk through exported services.
- Thin controllers (HTTP only), services hold business rules, Prisma access in the service or a small repository when queries grow. No logic in DTOs.
- One state machine for order status in one file (`order-status.ts`), used by the webhook, the expiry job and admin cancel. No status strings scattered around.
- Small, named functions; early returns; no function longer than about 40 lines; no file longer than about 250 lines.
- Errors: domain errors (`InsufficientStockError`, `InvalidSignatureError`) mapped to HTTP in one exception filter. Consistent error body `{ code, message }`.
- Consistent naming: kebab-case files, PascalCase classes, `*.controller.ts` / `*.service.ts` / `*.dto.ts` / `*.spec.ts`.
- Scales by design, not by complexity: stateless API (can run more than one instance), DB constraints do the hard guarantees (stock CHECK, unique keys), idempotent webhooks, indexes on `Order.status, expiresAt` and `Order.code`.
- No premature abstraction: no generic base repository, no CQRS, no event bus today.

Web (React):

- Atomic design: `components/atoms` (Button, Badge, Input, Price), `components/molecules` (ProductCard, CartItem, QuantityStepper, StatusBadge), `components/organisms` (ProductGrid, CartSummary, CheckoutForm, HeroBento), `pages/` (route components only compose organisms), `layouts/`.
- Design tokens (colors, type, spacing, radius) extracted once from the Stitch export into the Tailwind config; components use tokens, never raw hex values.
- Data access only through `api/` hooks (TanStack Query); components never call `fetch` directly. Shared types from `packages/shared`.
- One component per file, props typed, no prop drilling deeper than two levels (use a small context for the cart).
- Same naming and size rules as the API.

Both: lint + format (oxlint for the API, ESLint for the web app, Prettier for both) in CI, conventional commits, every PR small and focused, README explains the architecture in one diagram.

## 1. Scope

In scope today:

- Product catalog (carcass, eggs, breeding sets, DOC)
- Checkout: create order, reserve stock, create Midtrans Snap payment
- Midtrans webhook: signature check, amount check, idempotent status update
- Order status flow and payment event log
- Expiry job that releases stock for unpaid orders
- Small admin API (products, orders, cancel), protected by API key
- Swagger docs, deployed on consyclestudio.site

Out of scope today: admin UI (admin uses Swagger), user accounts, refunds through the Midtrans API, delivery tracking, Telegram notifications to dad (stage 2).

## 2. Stack

- NestJS + TypeScript (strict)
- Prisma 7 + PostgreSQL 18 (the platform's Postgres, own database and user), `@prisma/adapter-pg` driver adapter
- class-validator / class-transformer, @nestjs/swagger, @nestjs/throttler, @nestjs/schedule, helmet
- Midtrans Snap API called with plain `fetch` (no SDK, fewer dependencies, easier to explain)
- Vitest + Supertest for unit and e2e tests (the NestJS 12 default, native ESM)
- Money is always an integer in rupiah (`Int`), never float

## 3. Data model (Prisma)

Relations are declared, so every reference is a real foreign key with an index. Hard guarantees live in the database (see "DB-level rules" below the model).

```
enum ProductCategory { CARCASS EGG BREEDER_SET DOC }
enum OrderStatus { PENDING_PAYMENT PAID EXPIRED CANCELLED }
enum DeliveryMethod { PICKUP DELIVERY }
enum WebhookRejectReason { INVALID_SIGNATURE UNKNOWN_ORDER AMOUNT_MISMATCH STATUS_MISMATCH MALFORMED_PAYLOAD }

model Product {
  id         String  @id @default(cuid())
  sku        String  @unique
  name       String
  category   ProductCategory
  unit       String          // "ekor", "butir", "set (5 betina + 1 jantan)"
  priceIdr   Int             // CHECK priceIdr >= 0
  stock      Int             // CHECK stock >= 0
  active     Boolean @default(true)
  createdAt  DateTime @default(now())
  updatedAt  DateTime @updatedAt
  orderItems OrderItem[]
}

model Order {
  id             String   @id @default(cuid())
  code           String   @unique   // "KP-20261208-0001", also the Midtrans order_id
  customerName   String
  phone          String
  email          String?
  address        String?
  deliveryMethod DeliveryMethod
  status         OrderStatus @default(PENDING_PAYMENT)
  totalIdr       Int                // CHECK totalIdr >= 0
  expiresAt      DateTime
  paidAt         DateTime?
  needsReview    Boolean  @default(false)  // set when money arrives for an EXPIRED order
  createdAt      DateTime @default(now())
  items          OrderItem[]
  payment        Payment?
  @@index([status, expiresAt])      // expiry job query
}

model OrderItem {
  id           String  @id @default(cuid())
  orderId      String  -> Order (FK, indexed)
  productId    String  -> Product (FK, indexed)
  qty          Int     // CHECK qty > 0
  unitPriceIdr Int     // price snapshot at checkout, CHECK >= 0
}

model Payment {
  id          String  @id @default(cuid())
  orderId     String  @unique -> Order (FK)
  provider    String  @default("midtrans")
  snapToken   String
  redirectUrl String
  status      String  // last transaction_status from Midtrans
  paymentType String?
  grossAmount Int
  events      PaymentEvent[]
}

model PaymentEvent {           // verified webhooks only
  id                String   @id @default(cuid())
  paymentId         String   -> Payment (FK, indexed)
  transactionId     String
  transactionStatus String
  payload           Json
  receivedAt        DateTime @default(now())
  @@unique([transactionId, transactionStatus])   // dedupe repeated webhooks
}

model RejectedWebhook {        // anything that failed verification
  id         String   @id @default(cuid())
  orderCode  String?           // null when the payload has no usable order_id
  reason     WebhookRejectReason
  payload    Json
  ip         String?
  receivedAt DateTime @default(now())
}
```

DB-level rules (raw SQL in the first migration, Prisma cannot express them):

- CHECK constraints: `Product.stock >= 0`, `Product.priceIdr >= 0`, `Order.totalIdr >= 0`, `OrderItem.qty > 0`, `OrderItem.unitPriceIdr >= 0`.
- `order_code_seq`: a Postgres sequence for order codes. Code = `KP-` + order date (Asia/Jakarta, `YYYYMMDD`) + `-` + `nextval` zero-padded to 4 digits. The number never resets, so a code is unique forever (Midtrans rejects a reused `order_id`) and concurrent checkouts can never get the same number. Gaps after a rollback are fine.

Why unverified webhooks are not in `PaymentEvent`: if a forged event were stored there, its `(transactionId, transactionStatus)` pair would make the genuine Midtrans notification look like a duplicate and it would be ignored. Only events that passed every check enter the dedupe table; everything else goes to `RejectedWebhook` for auditing.

## 4. Endpoints

Public:

| Method | Path | Purpose |
|---|---|---|
| GET | /health | liveness + DB check |
| GET | /products | active products |
| GET | /products/:id | product detail |
| POST | /orders | checkout: validate, reserve stock, create Snap transaction, return `code` + `redirectUrl` |
| GET | /orders/:code?phone= | order status (phone must match, so codes can't be enumerated) |
| POST | /payments/midtrans/notification | Midtrans webhook |

Admin (header `x-api-key`):

| Method | Path | Purpose |
|---|---|---|
| POST | /admin/products | create product |
| PATCH | /admin/products/:id | update price, stock (absolute shelf count), active |
| GET | /admin/orders?status= | list orders |
| POST | /admin/orders/:code/cancel | cancel a pending order, release stock (204; 409 if not PENDING_PAYMENT) |

## 5. Core rules (the interview talking points)

**Checkout (POST /orders), in one DB transaction:**

1. Load products, reject inactive ones, compute total on the server (never trust client prices).
2. Reserve stock with a conditional update per item: `UPDATE "Product" SET stock = stock - $qty WHERE id = $id AND stock >= $qty`. If 0 rows are affected, roll back with 409 "stok tidak cukup". This prevents overselling under concurrent checkouts.
3. Create Order (PENDING_PAYMENT, expiresAt = now + 60 min) and items with price snapshot.
4. After commit, call Snap `POST https://app.sandbox.midtrans.com/snap/v1/transactions` with `order_id = code`, `gross_amount = totalIdr`, item details, and a Snap expiry of 55 minutes. Our `expiresAt` stays at 60 minutes: the 5 minute gap means Midtrans stops accepting payment before our expiry job can release the stock, so a customer cannot pay for an order we already expired. Save Payment. If the Midtrans call fails, cancel the order and release the stock.

**Webhook (POST /payments/midtrans/notification):**

1. Verify `signature_key == SHA512(order_id + status_code + gross_amount + SERVER_KEY)`. Invalid: insert a `RejectedWebhook` (reason INVALID_SIGNATURE), return 403.
2. Check `gross_amount` equals `Order.totalIdr` (Midtrans sends it as a string like `"15000.00"`). Unknown order or mismatch: `RejectedWebhook`, no status change.
3. Double-check by calling `GET https://api.sandbox.midtrans.com/v2/{order_id}/status` (never trust the payload alone).
4. Insert PaymentEvent (verified events only). Unique violation on (transactionId, transactionStatus) means it is a duplicate: return 200 and do nothing.
5. In a transaction, lock the order (`SELECT ... FOR UPDATE`) and apply the state machine:
   - `settlement`, or `capture` with fraud_status `accept`: PENDING_PAYMENT to PAID, set paidAt
   - `pending`: no change
   - `expire`, `cancel`, `deny`: PENDING_PAYMENT to EXPIRED or CANCELLED, release stock
   - any transition out of PAID, EXPIRED or CANCELLED is ignored and logged (no going backwards)
   - exception for money: `settlement` (or accepted `capture`) on an EXPIRED order keeps the status, sets `Order.needsReview = true` and logs a warning, so Erwin can refund or fulfil by hand
6. Response codes: 400 for a malformed body and 403 for a bad signature (neither can come from Midtrans), 503 when the Midtrans status API is unreachable (so Midtrans retries; not 502, which Cloudflare replaces with its own error page), and 200 for everything else: processed, duplicate, or recorded in `RejectedWebhook` (unknown order, amount or status mismatch), so Midtrans stops retrying.
7. Recording the `PaymentEvent` (`INSERT ... ON CONFLICT DO NOTHING`) and changing the order happen in one transaction: if the status change fails, the event rolls back too and Midtrans' retry is processed, not mistaken for a duplicate.

**Expiry job:** every 5 minutes, find PENDING_PAYMENT orders past `expiresAt`, mark EXPIRED and release stock in the same transaction. It is the safety net if a webhook is lost.

**Security:** no `.env` files (secrets via Podman secrets, see section 9), helmet, throttler (for example 60 requests/min per IP, stricter on POST /orders), ValidationPipe with whitelist + forbidNonWhitelisted, admin API key and Midtrans server key read from secret files (section 9, never env vars), no secrets in the repo, request logging without personal data.

## 6. Seed data

Kandang Pring products with placeholder prices (Erwin sets the real ones):

- Ayam KUB karkas (per ekor)
- Telur ayam KUB (per butir and per tray of 30)
- Indukan set: 5 betina + 1 jantan
- Indukan betina (satuan), Pejantan (satuan)
- DOC ayam KUB (per ekor)

The seed upserts by `sku`: running it again updates names and prices but never resets stock on an existing product. Known limitation: egg per butir and egg tray of 30 are separate SKUs with separate stock (they do not share one egg pool yet).

## 7. Tests (minimum)

- Checkout reserves stock and rejects when stock is insufficient
- Two parallel checkouts for the last unit: exactly one succeeds
- Webhook with a bad signature gets 403 and changes nothing
- The same settlement webhook sent twice: order PAID once, one event row
- Expire webhook releases stock; a settlement after PAID is ignored
- Midtrans calls are mocked in tests

## 8. Build order (about 8 hours)

| # | Step | Time |
|---|---|---|
| 1 | Scaffold NestJS, Prisma schema, migration with CHECK constraint, seed | 1 h |
| 2 | Products module + Swagger | 30 min |
| 3 | Orders: checkout with stock reservation, status endpoint | 1.5 h |
| 4 | Midtrans: Snap create, webhook, signature, status re-check, idempotency | 2 h |
| 5 | Expiry cron + admin endpoints | 1 h |
| 6 | Tests from section 7 | 1 h |
| 7 | Deploy on the platform (section 9) | 1 h |
| 8 | One real sandbox transaction end to end via Swagger | 30 min |
| 9 | Storefront (section 12) | 3 to 4 h |
| 10 | Deploy web, full end-to-end purchase from the storefront, README | 1 h |

If time runs short, cut in this order: storefront home page polish (keep catalog, cart, checkout, status), admin endpoints, then the expiry cron (keep the webhook expire path), then extra tests. Never cut signature check or idempotency.

## 9. Deploy on consyclestudio.site

- App: `kandang-pring-api`. Prod `shop-api.consyclestudio.site`, staging `shop-api-staging.consyclestudio.site`
- Multi-stage Containerfile, run as non-root, `prisma migrate deploy` on start
- Usual platform flow: PR, merge to develop (staging), smoke test + one sandbox payment, tag `v0.1.0` (prod), signed image
- Own Postgres database and user, connection limit set
- **No `.env` files anywhere in this project** (rule from Erwin, OWASP secrets management). No dotenv package, no `.env.example` with real values, nothing secret in the repo, image, compose file or logs.
- Secrets live in Podman secrets: `printf '%s' "<value>" | podman secret create kp_midtrans_server_key -` (same for `kp_database_url`, `kp_admin_api_key`), mounted into the container at `/run/secrets/<name>`. Separate secrets per environment (staging vs prod). The app always reads the same four names (`kp_database_url`, `kp_midtrans_server_key`, `kp_midtrans_signature_key`, `kp_admin_api_key`); the environment-specific secret is mounted under the generic name, for example `--secret kp_database_url_staging,target=kp_database_url`.
- The app reads secrets from files via a small `SecretsService` (`readFileSync('/run/secrets/<name>')`), validated at boot: missing secret means the app refuses to start. Non-secret config (`MIDTRANS_IS_PRODUCTION=false`, `PORT`, `WEB_BASE_URL` for the Snap finish redirect, and optional `MIDTRANS_SNAP_BASE_URL` / `MIDTRANS_API_BASE_URL` overrides used to point tests at a stub) may be plain env in the Quadlet/compose file. Also non-secret: `CORS_ORIGINS` (comma-separated storefront origins) and `CLIENT_IP_HEADER=cf-connecting-ip` (real client IP for rate limits and webhook audit rows; only safe when the API is reachable solely through Cloudflare). Example unit: `apps/api/deploy/kandang-pring-api-staging.container`.
- Local dev uses the same mechanism (Podman secrets + run in a container, or a directory outside the repo set via `SECRETS_DIR`). The Prisma CLI (`prisma.config.ts`) reads the database URL from the same secret file, so migrations never need a `DATABASE_URL` env var. Local Postgres is a throwaway `postgres:18` Podman container (prod runs PG 18). Tests use fake values only.
- Never log secrets; Prisma connection string is built from the secret at runtime.
- Cloudflare: **no Access** on this hostname (it must be public). Add a WAF skip rule so bot protection does not block `/payments/midtrans/notification`
- Midtrans sandbox dashboard, Settings > Configuration: Payment Notification URL = `https://shop-api.consyclestudio.site/payments/midtrans/notification`
- Health alert to Telegram if `/health` fails, and keep the laptop awake and online for the next few days

## 10. Before starting (Erwin)

1. Done: Midtrans account registered; sandbox Server Key stored as Podman secret `kp_midtrans_server_key` (selfhost). Since 28 October 2026 Midtrans signs payment notifications with a separate account-level Signature Secret Key, stored as `kp_midtrans_signature_key` (see `docs/DEPLOY.md`, Secrets). No Client Key: the API is backend-only and uses Snap `redirect_url`, so the Client Key (frontend-only, public) is not needed.
2. Done: Podman secrets under `selfhost`: `kp_midtrans_server_key`, `kp_database_url_staging`, `kp_database_url_prod`, `kp_admin_api_key`. Postgres databases/roles `kp_api_staging` and `kp_api_prod` live in the platform `postgres` container (created by `deploy/setup-database.sh`, owner-only access), reached as `postgres:5432` over the internal `infra-staging` / `infra` networks. The system Postgres is not reachable from app networks, see `docs/DEPLOY.md`.
3. Create the GitHub repo `Blackpossum/kandang-pring-farm` (monorepo) and push the master directory.
4. Done: Stitch export unpacked into `apps/web/design-source/` (23 screens).
5. Decide real seed prices, or keep placeholders for today.

## 11. Done means

Hakim can open `https://shop.consyclestudio.site`, add Kandang Pring products to the cart, check out, pay with the Midtrans sandbox simulator, and land on an order page showing PAID. `https://shop-api.consyclestudio.site/docs` shows the API. The repo is public with a README covering the flow, the rules in section 5, and how to pay in sandbox (test instructions on the site too, since nothing is real money).

## 12. Storefront (apps/web)

Stack: React + Vite + TypeScript, React Router, TanStack Query for API calls, Tailwind (the Stitch export is Tailwind). Static build served by a small container (Caddy or nginx) at `shop.consyclestudio.site`.

Design source mapping (`apps/web/design-source/`, each folder has a `code.html`):

| Stitch screen | Use |
|---|---|
| `kandang_pring_farm_brand_identity_board`, `kandang_pring_farm_status_color_badge_standard`, `kandangpringspotillustrations.html` | tokens, logo, status badge colors, illustrations |
| `anyaman_pagi_beranda_mobile`, `anyaman_pagi_beranda_desktop`, `kandang_pring_farm_pagi_di_kandang` | `/` home |
| `anyaman_pagi_detail_doc_ayam_kub` | product detail (optional today) |
| `state_1_added_to_cart_mobile`, `state_2_empty_cart_mobile`, `state_3_product_out_of_stock_mobile` | cart and stock states |
| `anyaman_pagi_form_pemesanan` | `/checkout` |
| `anyaman_pagi_pesanan_diterima_kp_0142`, `anyaman_pagi_status_pesanan` | `/pesanan/:code` |
| `anyaman_pagi_loading_egg_hatch`, `anyaman_pagi_loading_desktop` | loading states |
| `admin_*` | later (admin web, not today) |
| `android_*` | later (stage 2 Android app for dad, not today) |

Design source: the existing Google Stitch design for Kandang Pring Farm (bento-grid hero, green coop + bamboo logo, refined vector logo as the official one). The Stitch export is already in `apps/web/design-source/`; Claude Code turns it into React components, keeping its colors, type and layout. Do not invent a new visual style.

Pages:

| Route | Content |
|---|---|
| `/` | Stitch hero (bento grid), short farm story, featured products, CTA to catalog |
| `/produk` | catalog grouped by category (karkas, telur, indukan, DOC), stock badge, add to cart |
| `/keranjang` | cart (kept in localStorage, wrapped in try/catch), qty edit, server total shown only after checkout |
| `/checkout` | name, phone, email (optional), pickup or delivery + address; calls `POST /orders`, then redirects to `redirectUrl` |
| `/pesanan/:code` | order status (polls `GET /orders/:code?phone=` every 5 s while PENDING_PAYMENT), shows PAID, EXPIRED or CANCELLED |

Rules:

- Prices shown in the catalog come from the API; the client never sends prices, only product ids and qty.
- Snap finish redirect (`callbacks.finish` in the Snap request) points to `https://shop.consyclestudio.site/pesanan/{code}`. The phone used at checkout is kept in sessionStorage so the status page can call the API; if missing, the page asks for the phone.
- The status page trusts only the API (which trusts only the webhook), never the Snap redirect query params.
- A visible "Mode demo (sandbox)" banner with a link to Midtrans sandbox test payment instructions.
- API CORS allows only `https://shop.consyclestudio.site` (and the staging web origin).
- Indonesian UI copy; mobile first (main users are housewives on phones).
- Accessible basics: labels on inputs, visible focus, contrast from the Stitch palette checked.

Deploy: `shop.consyclestudio.site` (prod) and `shop-staging.consyclestudio.site` (staging), same PR > develop > tag flow, no secrets in the web app (it only knows the public API URL at build time).

Decided: Caddy (`apps/web/Containerfile`, `apps/web/deploy/Caddyfile`), one image per environment built with `--build-arg VITE_API_URL=...`, non-root, read-only root filesystem. Caddy sends a strict CSP whose `connect-src` is `API_ORIGIN` (runtime env, must match `VITE_API_URL`), `no-cache` on everything except the fingerprinted `/assets/*` (cached a year), and serves `index.html` for every client route. Cart prices on `/keranjang` and `/checkout` are labelled as an estimate; the server total is shown on the status page.

Decided after review of PR #9: `packages/shared` is the single source of the API contract for both apps (constant-object enums for order status, delivery method, category, error codes, HTTP methods; `ApiRoute`/`WebRoute` with a typed `buildPath`; field limits and the phone rule; category labels). It is compiled with `tsc` and built before the apps in CI and in both images. The storefront follows strict atomic design: only atoms hold Tailwind classes (typed style maps with semantic names), everything else composes atoms; forms are config objects rendered by `FormGenerator` with a `useForm` hook; routes are a table built from `WebRoute`.
