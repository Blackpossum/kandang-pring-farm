import type { ValueOf } from './enum.js';

/** Every API endpoint, as a path pattern. Both the controllers and the clients use these. */
export const ApiRoute = {
  Health: '/health',
  Products: '/products',
  Product: '/products/:productId',
  Orders: '/orders',
  Order: '/orders/:orderCode',
  MidtransNotification: '/payments/midtrans/notification',
  AdminProducts: '/admin/products',
  AdminProduct: '/admin/products/:productId',
  AdminOrders: '/admin/orders',
  AdminOrderCancel: '/admin/orders/:orderCode/cancel',
} as const;
export type ApiRoute = ValueOf<typeof ApiRoute>;

/** Storefront pages. The API needs OrderStatus for the Snap "finish" redirect. */
export const WebRoute = {
  Home: '/',
  Catalog: '/produk',
  Cart: '/keranjang',
  Checkout: '/checkout',
  OrderStatus: '/pesanan/:orderCode',
} as const;
export type WebRoute = ValueOf<typeof WebRoute>;

/** The ":name" parameters of a path pattern, as a union of names. */
export type PathParams<P extends string> =
  P extends `${string}:${infer Name}/${infer Rest}`
    ? Name | PathParams<`/${Rest}`>
    : P extends `${string}:${infer Name}`
      ? Name
      : never;

type QueryValue = string | number | undefined;

/** A pattern with parameters requires them; one without forbids them. */
export type PathOptions<P extends string> = ([PathParams<P>] extends [never]
  ? { params?: never }
  : { params: Record<PathParams<P>, string> }) & {
  query?: Record<string, QueryValue>;
};

type PathArgs<P extends string> = [PathParams<P>] extends [never]
  ? [options?: PathOptions<P>]
  : [options: PathOptions<P>];

/**
 * Fills a path pattern: encodes each parameter and builds the query string,
 * skipping undefined values. The compiler checks the parameter names, e.g.
 * buildPath(ApiRoute.Order, { params: { orderCode }, query: { phone } }).
 */
export function buildPath<P extends string>(
  pattern: P,
  ...[options]: PathArgs<P>
): string {
  const params: Record<string, string> = options?.params ?? {};
  const path = pattern.replace(/:(\w+)/g, (_match, name: string) => {
    const value = params[name];
    if (value === undefined) {
      throw new Error(`buildPath: missing parameter "${name}" for ${pattern}`);
    }
    return encodeURIComponent(value);
  });
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(options?.query ?? {})) {
    if (value !== undefined) query.set(key, String(value));
  }
  const search = query.toString();
  return search ? `${path}?${search}` : path;
}
