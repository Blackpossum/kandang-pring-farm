import type { CartLine } from './cart-reducer';

const KEY = 'kp-cart';

/**
 * localStorage can throw (private mode, quota, disabled) and may hold
 * anything, so reading validates the shape and falls back to an empty cart.
 */
export function loadCart(): CartLine[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter(isCartLine) : [];
  } catch {
    return [];
  }
}

export function saveCart(lines: CartLine[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    // The cart still works for this visit; it just will not survive a reload.
  }
}

function isCartLine(value: unknown): value is CartLine {
  const line = value as CartLine;
  return (
    typeof line === 'object' &&
    line !== null &&
    typeof line.productId === 'string' &&
    Number.isInteger(line.qty) &&
    line.qty > 0
  );
}
