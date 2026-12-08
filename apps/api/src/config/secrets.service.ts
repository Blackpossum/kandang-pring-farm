import { Injectable } from '@nestjs/common';
import { loadSecrets, type Secrets } from './secret-files.js';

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

  constructor() {
    this.#secrets = loadSecrets();
  }

  get databaseUrl(): string {
    return this.#secrets.databaseUrl;
  }

  get midtransServerKey(): string {
    return this.#secrets.midtransServerKey;
  }

  get adminApiKey(): string {
    return this.#secrets.adminApiKey;
  }
}
