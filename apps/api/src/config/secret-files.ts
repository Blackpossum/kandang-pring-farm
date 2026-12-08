import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * File names of the secrets the API needs. In a container each one is a
 * Podman secret mounted at /run/secrets/<name>; the environment-specific
 * secret (for example kp_database_url_staging) is mounted under this
 * generic name, so the code never knows which environment it runs in.
 */
export const SECRET_FILES = {
  databaseUrl: 'kp_database_url',
  /** Authorizes our calls to Midtrans (Snap, status API). */
  midtransServerKey: 'kp_midtrans_server_key',
  /**
   * Verifies the signature_key of Midtrans payment notifications. Since
   * 28 October 2026 Midtrans signs with this account-level key, which differs
   * from the server key once a new server key is generated.
   */
  midtransSignatureKey: 'kp_midtrans_signature_key',
  adminApiKey: 'kp_admin_api_key',
} as const;

/** Secrets that may be absent; the app starts without them. */
export const OPTIONAL_SECRET_FILES = {
  /**
   * Only while rotating the Signature Secret Key: the key being replaced, so
   * Midtrans retries signed with it are still accepted. Delete it once
   * notifications signed with the old key stop arriving.
   */
  midtransSignatureKeyPrevious: 'kp_midtrans_signature_key_previous',
} as const;

export type SecretKey = keyof typeof SECRET_FILES;
export type Secrets = Record<SecretKey, string>;
export type OptionalSecrets = Partial<
  Record<keyof typeof OPTIONAL_SECRET_FILES, string>
>;

const DEFAULT_SECRETS_DIR = '/run/secrets';

/** Thrown at boot when secrets are missing. Names only, never values. */
export class MissingSecretError extends Error {
  constructor(names: string[], dir: string) {
    super(`Missing or empty secret file(s) in ${dir}: ${names.join(', ')}`);
    this.name = 'MissingSecretError';
  }
}

/** SECRETS_DIR is a path, not a secret, so it may come from the environment. */
export function secretsDir(): string {
  return process.env.SECRETS_DIR ?? DEFAULT_SECRETS_DIR;
}

function readSecretFile(dir: string, name: string): string | undefined {
  try {
    const value = readFileSync(join(dir, name), 'utf8').trim();
    return value === '' ? undefined : value;
  } catch {
    return undefined;
  }
}

/** Reads one secret, throwing if it is missing or empty. */
export function readSecret(key: SecretKey, dir = secretsDir()): string {
  const value = readSecretFile(dir, SECRET_FILES[key]);
  if (value === undefined) {
    throw new MissingSecretError([SECRET_FILES[key]], dir);
  }
  return value;
}

/** Reads the optional secrets; a missing one is simply left out. */
export function loadOptionalSecrets(dir = secretsDir()): OptionalSecrets {
  const keys = Object.keys(OPTIONAL_SECRET_FILES) as Array<
    keyof typeof OPTIONAL_SECRET_FILES
  >;
  return Object.fromEntries(
    keys
      .map((key) => [key, readSecretFile(dir, OPTIONAL_SECRET_FILES[key])])
      .filter(([, value]) => value !== undefined),
  ) as OptionalSecrets;
}

/** Reads every secret and reports all missing ones in a single error. */
export function loadSecrets(dir = secretsDir()): Secrets {
  const keys = Object.keys(SECRET_FILES) as SecretKey[];
  const entries = keys.map(
    (key) => [key, readSecretFile(dir, SECRET_FILES[key])] as const,
  );
  const missing = entries
    .filter(([, value]) => value === undefined)
    .map(([key]) => SECRET_FILES[key]);
  if (missing.length > 0) {
    throw new MissingSecretError(missing, dir);
  }
  return Object.fromEntries(entries) as Secrets;
}
