import { WebRoute, buildPath } from '@kandang-pring/shared';
import { Injectable, Logger } from '@nestjs/common';
import { AppConfigService } from '../config/app-config.service.js';
import { SecretsService } from '../config/secrets.service.js';
import { PaymentGatewayError } from './payments.errors.js';

const TIMEOUT_MS = 10_000;
/** Snap stops accepting payment 5 minutes before our order expires (60). */
export const SNAP_EXPIRY_MINUTES = 55;
const SNAP_ITEM_NAME_MAX = 50; // Midtrans limit

export type SnapRequest = {
  orderCode: string;
  grossAmount: number;
  items: { id: string; name: string; price: number; quantity: number }[];
  customer: { name: string; phone: string; email: string | null };
};

export type SnapTransaction = { token: string; redirectUrl: string };

/** A transaction as reported by the Midtrans status API. */
export type VerifiedTransaction = {
  transactionId: string;
  transactionStatus: string;
  fraudStatus: string | undefined;
  grossAmount: string;
  paymentType: string | undefined;
};

/**
 * Midtrans over plain fetch: two endpoints do not justify an SDK, and every
 * request is visible here. Failures are logged with details and surface as
 * PaymentGatewayError, which never exposes them to the client.
 */
@Injectable()
export class MidtransClient {
  private readonly logger = new Logger(MidtransClient.name);

  constructor(
    private readonly secrets: SecretsService,
    private readonly config: AppConfigService,
  ) {}

  async createSnapTransaction(request: SnapRequest): Promise<SnapTransaction> {
    const url = `${this.config.midtransSnapBaseUrl}/snap/v1/transactions`;
    const data = await this.send(url, 'POST', this.snapBody(request));
    if (
      typeof data.token !== 'string' ||
      typeof data.redirect_url !== 'string'
    ) {
      this.logger.error(`Snap response without token for ${request.orderCode}`);
      throw new PaymentGatewayError();
    }
    return { token: data.token, redirectUrl: data.redirect_url };
  }

  /** The source of truth for a webhook. Null when Midtrans has no such order. */
  async getTransaction(orderCode: string): Promise<VerifiedTransaction | null> {
    const url = `${this.config.midtransApiBaseUrl}/v2/${encodeURIComponent(orderCode)}/status`;
    const data = await this.send(url, 'GET');
    // The status API answers HTTP 200 with status_code "404" for unknown orders.
    if (data.status_code === '404' || typeof data.transaction_id !== 'string') {
      return null;
    }
    return {
      transactionId: data.transaction_id,
      transactionStatus: String(data.transaction_status),
      fraudStatus: optionalString(data.fraud_status),
      grossAmount: String(data.gross_amount),
      paymentType: optionalString(data.payment_type),
    };
  }

  private snapBody(request: SnapRequest): object {
    return {
      transaction_details: {
        order_id: request.orderCode,
        gross_amount: request.grossAmount,
      },
      item_details: request.items.map((item) => ({
        ...item,
        name: item.name.slice(0, SNAP_ITEM_NAME_MAX),
      })),
      customer_details: {
        first_name: request.customer.name,
        phone: request.customer.phone,
        ...(request.customer.email ? { email: request.customer.email } : {}),
      },
      expiry: { unit: 'minutes', duration: SNAP_EXPIRY_MINUTES },
      credit_card: { secure: true },
      callbacks: {
        finish: `${this.config.webBaseUrl}${buildPath(WebRoute.OrderStatus, { params: { orderCode: request.orderCode } })}`,
      },
    };
  }

  private async send(
    url: string,
    method: 'GET' | 'POST',
    body?: object,
  ): Promise<Record<string, unknown>> {
    let response: Response;
    try {
      response = await fetch(url, {
        method,
        headers: this.headers(),
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      this.logger.error(`Midtrans ${method} ${url} failed: ${String(error)}`);
      throw new PaymentGatewayError();
    }
    if (!response.ok) {
      const reason = await errorReason(response);
      this.logger.error(
        `Midtrans ${method} ${url} returned ${response.status}: ${reason}`,
      );
      throw new PaymentGatewayError();
    }
    return (await response.json()) as Record<string, unknown>;
  }

  /** Basic auth: the server key as username, empty password. */
  private headers(): Record<string, string> {
    const credentials = Buffer.from(
      `${this.secrets.midtransServerKey}:`,
    ).toString('base64');
    return {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: `Basic ${credentials}`,
    };
  }
}

function optionalString(value: unknown): string | undefined {
  return typeof value === 'string' ? value : undefined;
}

const MAX_REASON_LENGTH = 200;

/**
 * Midtrans' own explanation of a failed call ({ error } or { error_messages }),
 * for the server log only. These bodies hold no secrets or buyer data; the
 * text is still capped so a proxy's HTML page cannot flood the log.
 */
async function errorReason(response: Response): Promise<string> {
  const text = await response.text().catch(() => '');
  try {
    const body = JSON.parse(text) as {
      error?: unknown;
      error_messages?: unknown;
    };
    const messages = Array.isArray(body.error_messages)
      ? body.error_messages.join('; ')
      : body.error;
    if (typeof messages === 'string' && messages !== '') {
      return messages.slice(0, MAX_REASON_LENGTH);
    }
  } catch {
    // Not JSON: fall through to the raw text.
  }
  return text.slice(0, MAX_REASON_LENGTH) || 'no body';
}
