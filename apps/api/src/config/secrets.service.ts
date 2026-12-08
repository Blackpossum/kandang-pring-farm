import { Injectable } from '@nestjs/common';
import {
  loadOptionalSecrets,
  loadSecrets,
  type OptionalSecrets,
  type Secrets,
} from './secret-files.js';

/**
 * The only place the app gets secrets from. Every secret is read once, at
 * boot, from files (see secret-files.ts); a missing one throws, so the app
 * refuses to start instead of failing on the first payment.
 *
 * Values sit in a #private field: console.log(service) or JSON.stringify
 * cannot reveal them, only the explicit getters can.
 */
@Injectable()
export class SecretsService {
  readonly #secrets: Secrets;
  readonly #optional: OptionalSecrets;

  constructor() {
    this.#secrets = loadSecrets();
    this.#optional = loadOptionalSecrets();
  }

  get databaseUrl(): string {
    return this.#secrets.databaseUrl;
  }

  get midtransServerKey(): string {
    return this.#secrets.midtransServerKey;
  }

  /**
   * Keys a notification signature may match: the current Signature Secret
   * Key, plus the previous one while a rotation is in progress.
   */
  get midtransSignatureKeys(): readonly string[] {
    const previous = this.#optional.midtransSignatureKeyPrevious;
    const current = this.#secrets.midtransSignatureKey;
    return previous ? [current, previous] : [current];
  }

  get adminApiKey(): string {
    return this.#secrets.adminApiKey;
  }
}
