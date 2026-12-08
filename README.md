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

## Known limitations

- Egg SKUs do not share stock yet: "Telur ayam KUB" per butir and the tray of 30 are separate products with separate stock counts. Selling a tray does not reduce the per-butir stock.
