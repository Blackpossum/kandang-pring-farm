import { describe, expect, it } from 'vitest';
import { ApiRoute, WebRoute, buildPath } from './routes.js';

describe('buildPath', () => {
  it('returns a pattern without parameters unchanged', () => {
    expect(buildPath(ApiRoute.Products)).toBe('/products');
  });

  it('fills and encodes parameters', () => {
    expect(
      buildPath(WebRoute.OrderStatus, { params: { orderCode: 'KP 1/2' } }),
    ).toBe('/pesanan/KP%201%2F2');
  });

  it('builds the query string and skips undefined values', () => {
    const path = buildPath(ApiRoute.Order, {
      params: { orderCode: 'KP-20261208-0001' },
      query: { phone: '+62812', missing: undefined },
    });
    expect(path).toBe('/orders/KP-20261208-0001?phone=%2B62812');
  });

  it('fills several parameters', () => {
    expect(
      buildPath(ApiRoute.AdminOrderCancel, { params: { orderCode: 'KP-1' } }),
    ).toBe('/admin/orders/KP-1/cancel');
  });
});
