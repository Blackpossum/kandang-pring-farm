import { tmpdir } from 'node:os';
import { join } from 'node:path';

/**
 * E2E tests run the real app against a throwaway Postgres. Every value here
 * is a fake test value, never a real secret. The test database URL may come
 * from TEST_DATABASE_URL (CI) and defaults to the local test container:
 *   podman run -d --name kp-postgres-test -p 127.0.0.1:55433:5432 \
 *     -e POSTGRES_USER=kp_test -e POSTGRES_PASSWORD=kp_test \
 *     -e POSTGRES_DB=kp_api_test docker.io/library/postgres:18
 */
export const E2E_SECRETS_DIR = join(tmpdir(), 'kp-api-e2e-secrets');

export const FAKE_SECRETS = {
  kp_database_url:
    process.env.TEST_DATABASE_URL ??
    'postgresql://kp_test:kp_test@127.0.0.1:55433/kp_api_test',
  kp_midtrans_server_key: 'e2e-fake-midtrans-server-key',
  // Deliberately different from the server key, as on a real account since
  // 28 October 2026, so a check against the wrong key fails the tests.
  kp_midtrans_signature_key: 'e2e-fake-midtrans-signature-key',
  kp_admin_api_key: 'e2e-fake-admin-api-key',
};
