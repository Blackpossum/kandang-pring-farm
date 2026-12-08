import { orderTotal } from './checkout.service.js';

describe('orderTotal', () => {
  it('multiplies database prices by quantity', () => {
    const lines = [
      { product: { id: 'a', name: 'Karkas', priceIdr: 85_000 }, qty: 2 },
      { product: { id: 'b', name: 'Telur', priceIdr: 2_500 }, qty: 10 },
    ];
    expect(orderTotal(lines)).toBe(195_000);
  });
});
