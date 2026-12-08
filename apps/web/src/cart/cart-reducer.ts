/** A cart holds ids and quantities only; prices always come from the API. */
export type CartLine = { productId: string; qty: number };

export type CartAction =
  | { type: 'add'; productId: string }
  | { type: 'setQty'; productId: string; qty: number }
  | { type: 'remove'; productId: string }
  | { type: 'clear' };

/** Same ceiling as the API's per-item limit. */
export const MAX_QTY = 100;

export function cartReducer(lines: CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case 'add': {
      const existing = lines.find(
        (line) => line.productId === action.productId,
      );
      return existing
        ? setQty(lines, action.productId, existing.qty + 1)
        : [...lines, { productId: action.productId, qty: 1 }];
    }
    case 'setQty':
      return setQty(lines, action.productId, action.qty);
    case 'remove':
      return lines.filter((line) => line.productId !== action.productId);
    case 'clear':
      return [];
  }
}

/** Qty 0 or less removes the line; anything above MAX_QTY is capped. */
function setQty(lines: CartLine[], productId: string, qty: number): CartLine[] {
  if (qty <= 0) {
    return lines.filter((line) => line.productId !== productId);
  }
  const capped = Math.min(Math.floor(qty), MAX_QTY);
  return lines.map((line) =>
    line.productId === productId ? { ...line, qty: capped } : line,
  );
}
