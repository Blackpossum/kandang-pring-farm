# Kandang Pring Farm

Online shop for Kandang Pring Farm, a family Ayam KUB farm in Boyolali: carcasses, eggs, breeding sets and DOC.

- `apps/api`: NestJS + Prisma + PostgreSQL, Midtrans payments (sandbox)
- `apps/web`: React + Vite storefront, built from the Google Stitch design
- `packages/shared`: shared TypeScript types

Build plan and architecture: `docs/BUILD_BRIEF.md`.

## Local API development

No `.env` files: the API and the Prisma CLI read secrets from files in `SECRETS_DIR` (default `/run/secrets`). Keep the local directory outside the repo.

```bash
mkdir -p ~/.config/kandang-pring/secrets && chmod 700 ~/.config/kandang-pring/secrets
export SECRETS_DIR=~/.config/kandang-pring/secrets
# write kp_database_url, kp_midtrans_server_key, kp_admin_api_key there (one value per file)
pnpm --filter @kandang-pring/api db:migrate:dev
pnpm --filter @kandang-pring/api db:seed
pnpm --filter @kandang-pring/api start:dev
```

Local Postgres is a throwaway `postgres:18` Podman container (prod runs PG 18).

## Local storefront development

The storefront talks to the API at `VITE_API_URL` (default `http://localhost:3000`). Start the API with `CORS_ORIGINS=http://localhost:5173` so the browser may call it, then:

```bash
pnpm --filter @kandang-pring/web dev
```

Routes: `/` home, `/produk` catalog, `/keranjang` cart, `/checkout`, `/pesanan/:code` order status. The status page trusts only the API answer, never the query string Snap redirects with.

The web image is built once per environment, because Vite bakes the public API URL into the bundle; Caddy serves it with a strict Content-Security-Policy whose `connect-src` comes from `API_ORIGIN` at runtime (example unit in `apps/web/deploy/`):

```bash
podman build -f apps/web/Containerfile --build-arg VITE_API_URL=https://shop-api-staging.consyclestudio.site -t kandang-pring-web:staging .
```

## Tests

Unit tests need nothing; e2e tests run the real app against a throwaway Postgres 18 (fake credentials, Midtrans replaced by a fake):

```bash
podman run -d --name kp-postgres-test -p 127.0.0.1:55433:5432 -e POSTGRES_USER=kp_test -e POSTGRES_PASSWORD=kp_test -e POSTGRES_DB=kp_api_test docker.io/library/postgres:18
pnpm --filter @kandang-pring/api test
pnpm --filter @kandang-pring/api test:e2e
```

Storefront: `pnpm --filter @kandang-pring/web test` (Vitest, pure logic: cart, validation, formatting).

CI (`.github/workflows/ci.yml`) runs lint, typecheck, format check, unit and e2e tests for the API, lint, typecheck, format check, tests and a build for the web app, and builds both images on every PR.

## Known limitations

- Egg SKUs do not share stock yet: "Telur ayam KUB" per butir and the tray of 30 are separate products with separate stock counts. Selling a tray does not reduce the per-butir stock.
