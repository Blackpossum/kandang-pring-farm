import { defineConfig } from 'vitest/config';
import { E2E_SECRETS_DIR } from './test/e2e-env.js';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['test/**/*.e2e-spec.ts'],
    globalSetup: ['./test/global-setup.ts'],
    env: { SECRETS_DIR: E2E_SECRETS_DIR, THROTTLE_DISABLED: 'true' },
    // One database for all files: run them one after another.
    fileParallelism: false,
    hookTimeout: 60_000,
    testTimeout: 30_000,
  },
});
