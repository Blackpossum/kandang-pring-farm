import { Injectable } from '@nestjs/common';

/**
 * Non-secret settings. These may come from plain env vars in the Quadlet or
 * compose file; secrets never do (see SecretsService).
 */
@Injectable()
export class AppConfigService {
  readonly midtransIsProduction = process.env.MIDTRANS_IS_PRODUCTION === 'true';

  /** Overridable so tests and local runs can point at a Midtrans stub. */
  readonly midtransSnapBaseUrl =
    process.env.MIDTRANS_SNAP_BASE_URL ??
    (this.midtransIsProduction
      ? 'https://app.midtrans.com'
      : 'https://app.sandbox.midtrans.com');

  readonly midtransApiBaseUrl =
    process.env.MIDTRANS_API_BASE_URL ??
    (this.midtransIsProduction
      ? 'https://api.midtrans.com'
      : 'https://api.sandbox.midtrans.com');

  /** Storefront origin, used for the Snap "finish" redirect. */
  readonly webBaseUrl =
    process.env.WEB_BASE_URL ?? 'https://shop.consyclestudio.site';

  /** Browser origins allowed to call the API (the storefront only). */
  readonly corsOrigins = (
    process.env.CORS_ORIGINS ??
    'https://shop.consyclestudio.site,https://shop-staging.consyclestudio.site'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}
