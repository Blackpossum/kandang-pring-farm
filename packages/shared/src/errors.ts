import type { ValueOf } from './enum.js';

/** Business rule violations the API answers with, as { code, message }. */
export const ErrorCode = {
  ProductNotFound: 'PRODUCT_NOT_FOUND',
  ProductUnavailable: 'PRODUCT_UNAVAILABLE',
  InsufficientStock: 'INSUFFICIENT_STOCK',
  InvalidPhone: 'INVALID_PHONE',
  OrderNotFound: 'ORDER_NOT_FOUND',
  PaymentGatewayError: 'PAYMENT_GATEWAY_ERROR',
  MalformedWebhook: 'MALFORMED_WEBHOOK',
  InvalidSignature: 'INVALID_SIGNATURE',
  SkuTaken: 'SKU_TAKEN',
  OrderNotCancellable: 'ORDER_NOT_CANCELLABLE',
  /** Any unexpected server failure; details stay in the server log. */
  InternalError: 'INTERNAL_ERROR',
} as const;
export type ErrorCode = ValueOf<typeof ErrorCode>;

/** Failures a client sees without a usable API answer. */
export const ClientErrorCode = {
  /** The request never got a response (offline, DNS, CORS, server down). */
  Network: 'NETWORK_ERROR',
  /** A non-2xx response without the { code, message } body. */
  UnexpectedResponse: 'UNEXPECTED_RESPONSE',
} as const;
export type ClientErrorCode = ValueOf<typeof ClientErrorCode>;

/** What the buyer reads for each client side failure. */
export const ClientErrorMessage: Record<ClientErrorCode, string> = {
  [ClientErrorCode.Network]:
    'Tidak bisa terhubung ke server. Periksa koneksi internet.',
  [ClientErrorCode.UnexpectedResponse]: 'Terjadi kesalahan, silakan coba lagi.',
};
