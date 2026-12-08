/**
 * Request and response shapes of the HTTP API, as seen by clients. Mirrors
 * the API response DTOs; keep the two in step when an endpoint changes.
 */
import type { DeliveryMethod, OrderStatus, ProductCategory } from './domain.js';
import type { ClientErrorCode, ErrorCode } from './errors.js';

/** GET /products, GET /products/:productId */
export type ProductDto = {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  unit: string;
  /** Whole rupiah. */
  priceIdr: number;
  stock: number;
};

export type OrderItemInput = { productId: string; qty: number };

/** POST /orders body. Never carries prices: the server prices the cart. */
export type CreateOrderRequest = {
  customerName: string;
  phone: string;
  email?: string;
  deliveryMethod: DeliveryMethod;
  address?: string;
  items: OrderItemInput[];
};

/** POST /orders response: send the customer to redirectUrl to pay. */
export type CheckoutResponse = {
  code: string;
  status: OrderStatus;
  totalIdr: number;
  expiresAt: string;
  redirectUrl: string;
};

export type OrderItemDto = {
  productName: string;
  unit: string;
  qty: number;
  unitPriceIdr: number;
};

/** GET /orders/:orderCode?phone= */
export type OrderDto = {
  code: string;
  status: OrderStatus;
  totalIdr: number;
  expiresAt: string;
  customerName: string;
  deliveryMethod: DeliveryMethod;
  paidAt: string | null;
  createdAt: string;
  /** Snap payment page while the order awaits payment, else null. */
  paymentUrl: string | null;
  items: OrderItemDto[];
};

/**
 * Every API error body. Framework errors (validation, throttling) use the
 * HTTP status name as code, e.g. BAD_REQUEST, hence the open string.
 */
export type ApiErrorBody = {
  code: ErrorCode | ClientErrorCode | (string & {});
  message: string;
};
