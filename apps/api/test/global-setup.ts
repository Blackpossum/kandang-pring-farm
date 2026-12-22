import { execSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { E2E_SECRETS_DIR, FAKE_SECRETS } from './e2e-env.js';

/**
 * Runs once before all e2e files: writes the fake secret files (the app reads
 * secrets the same way as in production) and applies the migrations.
 */
export default function setup(): void {
  mkdirSync(E2E_SECRETS_DIR, { recursive: true, mode: 0o700 });
  for (const [name, value] of Object.entries(FAKE_SECRETS)) {
    writeFileSync(join(E2E_SECRETS_DIR, name), value, { mode: 0o600 });
  }
  execSync('pnpm exec prisma migrate deploy', {
    stdio: 'inherit',
    env: { ...process.env, SECRETS_DIR: E2E_SECRETS_DIR },
  });
}
