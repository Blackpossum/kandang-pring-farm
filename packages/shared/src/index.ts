/**
 * The HTTP contract of the Kandang Pring API, as seen by clients. Types only:
 * nothing here exists at runtime. Mirrors the API response DTOs; keep the two
 * in step when an endpoint changes.
 */

export type ProductCategory = 'CARCASS' | 'EGG' | 'BREEDER_SET' | 'DOC';
export type OrderStatus = 'PENDING_PAYMENT' | 'PAID' | 'EXPIRED' | 'CANCELLED';
export type DeliveryMethod = 'PICKUP' | 'DELIVERY';

/** GET /products, GET /products/:id */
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

/** POST /orders body. Never carries prices: the server prices the cart. */
export type CreateOrderRequest = {
  customerName: string;
  phone: string;
  email?: string;
  deliveryMethod: DeliveryMethod;
  address?: string;
  items: { productId: string; qty: number }[];
};

/** POST /orders response: send the customer to redirectUrl to pay. */
export type CheckoutResponse = {
  code: string;
  status: OrderStatus;
  totalIdr: number;
  expiresAt: string;
  redirectUrl: string;
};

/** GET /orders/:code?phone= */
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
  items: { productName: string; unit: string; qty: number; unitPriceIdr: number }[];
};

/** Every API error body. */
export type ApiErrorBody = { code: string; message: string };
