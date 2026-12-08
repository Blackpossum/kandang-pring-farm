import { defineConfig } from 'prisma/config';
import { readSecret } from './src/config/secret-files.js';

// The Prisma CLI (migrate, seed, studio) reads the database URL from the same
// secret file as the app, so no DATABASE_URL env var or .env file is needed.
// The getter defers the read: `prisma generate` never touches it, so it works
// in CI and image builds where no secret is mounted.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    get url() {
      return readSecret('databaseUrl');
    },
  },
});
