# Kandang Pring API: one-day build brief

Brief for Claude Code. Goal: by tonight, a public backend for Kandang Pring Farm that shows e-commerce (catalog, cart, checkout, stock) and payment transaction handling (Midtrans sandbox, webhook, idempotency). It is the proof project for The Loud Minority screening questions 2 and 3.

Erwin writes the code himself with Claude Code as pair and reviewer. Every part must be something he can explain in an interview.

---

## 1. Scope

In scope today:

- Product catalog (carcass, eggs, breeding sets, DOC)
- Checkout: create order, reserve stock, create Midtrans Snap payment
- Midtrans webhook: signature check, amount check, idempotent status update
- Order status flow and payment event log
- Expiry job that releases stock for unpaid orders
- Small admin API (products, orders, cancel), protected by API key
- Swagger docs, deployed on consyclestudio.site

Out of scope today: frontend, user accounts, refunds through the Midtrans API, delivery tracking, Telegram notifications to dad (stage 2).

## 2. Stack

- NestJS + TypeScript (strict)
- Prisma + PostgreSQL (the platform's Postgres, own database and user)
- class-validator / class-transformer, @nestjs/swagger, @nestjs/throttler, @nestjs/schedule, helmet
- Midtrans Snap API called with plain `fetch` (no SDK, fewer dependencies, easier to explain)
- Jest + Supertest for e2e tests
- Money is always an integer in rupiah (`Int`), never float

## 3. Data model (Prisma)

```
enum ProductCategory { CARCASS EGG BREEDER_SET DOC }
enum OrderStatus { PENDING_PAYMENT PAID EXPIRED CANCELLED }
enum DeliveryMethod { PICKUP DELIVERY }

model Product {
  id         String  @id @default(cuid())
  sku        String  @unique
  name       String
  category   ProductCategory
  unit       String          // "ekor", "butir", "set (5 betina + 1 jantan)"
  priceIdr   Int
  stock      Int             // CHECK stock >= 0 via raw SQL migration
  active     Boolean @default(true)
  updatedAt  DateTime @updatedAt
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
  totalIdr       Int
  expiresAt      DateTime
  paidAt         DateTime?
  createdAt      DateTime @default(now())
  items          OrderItem[]
  payment        Payment?
}

model OrderItem {
  id           String @id @default(cuid())
  orderId      String
  productId    String
  qty          Int
  unitPriceIdr Int        // price snapshot at checkout
}

model Payment {
  id          String  @id @default(cuid())
  orderId     String  @unique
  provider    String  @default("midtrans")
  snapToken   String
  redirectUrl String
  status      String  // last transaction_status from Midtrans
  paymentType String?
  grossAmount Int
  events      PaymentEvent[]
}

model PaymentEvent {
  id                String   @id @default(cuid())
  paymentId         String
  transactionId     String
  transactionStatus String
  signatureValid    Boolean
  payload           Json
  receivedAt        DateTime @default(now())
  @@unique([transactionId, transactionStatus])   // dedupe repeated webhooks
}
```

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
| PATCH | /admin/products/:id | update price, stock, active |
| GET | /admin/orders?status= | list orders |
| POST | /admin/orders/:code/cancel | cancel a pending order, release stock |

## 5. Core rules (the interview talking points)

**Checkout (POST /orders), in one DB transaction:**

1. Load products, reject inactive ones, compute total on the server (never trust client prices).
2. Reserve stock with a conditional update per item: `UPDATE "Product" SET stock = stock - $qty WHERE id = $id AND stock >= $qty`. If 0 rows are affected, roll back with 409 "stok tidak cukup". This prevents overselling under concurrent checkouts.
3. Create Order (PENDING_PAYMENT, expiresAt = now + 60 min) and items with price snapshot.
4. After commit, call Snap `POST https://app.sandbox.midtrans.com/snap/v1/transactions` with `order_id = code`, `gross_amount = totalIdr`, item details, and expiry 60 minutes. Save Payment. If the Midtrans call fails, cancel the order and release the stock.

**Webhook (POST /payments/midtrans/notification):**

1. Verify `signature_key == SHA512(order_id + status_code + gross_amount + SERVER_KEY)`. Invalid: log the event with signatureValid=false, return 403.
2. Check `gross_amount` equals `Order.totalIdr`.
3. Double-check by calling `GET https://api.sandbox.midtrans.com/v2/{order_id}/status` (never trust the payload alone).
4. Insert PaymentEvent. Unique violation on (transactionId, transactionStatus) means it is a duplicate: return 200 and do nothing.
5. In a transaction, lock the order (`SELECT ... FOR UPDATE`) and apply the state machine:
   - `settlement`, or `capture` with fraud_status `accept`: PENDING_PAYMENT to PAID, set paidAt
   - `pending`: no change
   - `expire`, `cancel`, `deny`: PENDING_PAYMENT to EXPIRED or CANCELLED, release stock
   - any transition out of PAID, EXPIRED or CANCELLED is ignored and logged (no going backwards)
6. Always return 200 for valid, processed or duplicate events so Midtrans stops retrying.

**Expiry job:** every 5 minutes, find PENDING_PAYMENT orders past `expiresAt`, mark EXPIRED and release stock in the same transaction. It is the safety net if a webhook is lost.

**Security:** no `.env` files (secrets via Podman secrets, see section 9), helmet, throttler (for example 60 requests/min per IP, stricter on POST /orders), ValidationPipe with whitelist + forbidNonWhitelisted, admin API key from env, server key only in env, no secrets in the repo, request logging without personal data.

## 6. Seed data

Kandang Pring products with placeholder prices (Erwin sets the real ones):

- Ayam KUB karkas (per ekor)
- Telur ayam KUB (per butir and per tray of 30)
- Indukan set: 5 betina + 1 jantan
- Indukan betina (satuan), Pejantan (satuan)
- DOC ayam KUB (per ekor)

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
| 8 | One real sandbox transaction end to end + README | 30 min |

If time runs short, cut in this order: admin endpoints, then the expiry cron (keep the webhook expire path), then extra tests. Never cut signature check or idempotency.

## 9. Deploy on consyclestudio.site

- App: `kandang-pring-api`. Prod `shop-api.consyclestudio.site`, staging `shop-api-staging.consyclestudio.site`
- Multi-stage Containerfile, run as non-root, `prisma migrate deploy` on start
- Usual platform flow: PR, merge to develop (staging), smoke test + one sandbox payment, tag `v0.1.0` (prod), signed image
- Own Postgres database and user, connection limit set
- **No `.env` files anywhere in this project** (rule from Erwin, OWASP secrets management). No dotenv package, no `.env.example` with real values, nothing secret in the repo, image, compose file or logs.
- Secrets live in Podman secrets: `printf '%s' "<value>" | podman secret create kp_midtrans_server_key -` (same for `kp_database_url`, `kp_admin_api_key`), mounted into the container at `/run/secrets/<name>`. Separate secrets per environment (staging vs prod).
- The app reads secrets from files via a small `SecretsService` (`readFileSync('/run/secrets/<name>')`), validated at boot: missing secret means the app refuses to start. Non-secret config (`MIDTRANS_IS_PRODUCTION=false`, port) may be plain env in the Quadlet/compose file.
- Local dev uses the same mechanism (Podman secrets + run in a container, or a `secrets/` path outside the repo set via `SECRETS_DIR`). Tests use fake values only.
- Never log secrets; Prisma connection string is built from the secret at runtime.
- Cloudflare: **no Access** on this hostname (it must be public). Add a WAF skip rule so bot protection does not block `/payments/midtrans/notification`
- Midtrans sandbox dashboard, Settings > Configuration: Payment Notification URL = `https://shop-api.consyclestudio.site/payments/midtrans/notification`
- Health alert to Telegram if `/health` fails, and keep the laptop awake and online for the next few days

## 10. Before starting (Erwin)

1. Done: Midtrans account registered; sandbox Server Key stored as Podman secret `kp_midtrans_server_key` (selfhost). No Client Key: the API is backend-only and uses Snap `redirect_url`, so the Client Key (frontend-only, public) is not needed.
2. Done: Podman secrets under `selfhost`: `kp_midtrans_server_key`, `kp_database_url_staging`, `kp_database_url_prod`, `kp_admin_api_key`. Postgres databases/roles `kp_api_staging` and `kp_api_prod` exist (owner-only access). Host from the container: `host.containers.internal:5432`.
3. Create the GitHub repo `Blackpossum/kandang-pring-api`.
4. Decide real seed prices, or keep placeholders for today.

## 11. Done means

Hakim can open `https://shop-api.consyclestudio.site/docs`, create an order, open the Snap link, pay with the Midtrans sandbox simulator, and see the order go to PAID. The repo is public with a README covering the flow and the rules in section 5.
