import { FieldLimit, type ValueOf } from '@kandang-pring/shared';

/** A cart holds ids and quantities only; prices always come from the API. */
export type CartLine = { productId: string; qty: number };

export const CartActionType = {
  Add: 'add',
  SetQty: 'setQty',
  Remove: 'remove',
  RetainOnly: 'retainOnly',
  Clear: 'clear',
} as const;
export type CartActionType = ValueOf<typeof CartActionType>;

export type CartAction =
  | { type: typeof CartActionType.Add; productId: string }
  | { type: typeof CartActionType.SetQty; productId: string; qty: number }
  | { type: typeof CartActionType.Remove; productId: string }
  | { type: typeof CartActionType.RetainOnly; productIds: ReadonlySet<string> }
  | { type: typeof CartActionType.Clear };

export function cartReducer(lines: CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case CartActionType.Add:
      return addOne(lines, action.productId);
    case CartActionType.SetQty:
      return setQty(lines, action.productId, action.qty);
    case CartActionType.Remove:
      return lines.filter((line) => line.productId !== action.productId);
    case CartActionType.RetainOnly:
      return retainOnly(lines, action.productIds);
    case CartActionType.Clear:
      return [];
  }
}

function addOne(lines: CartLine[], productId: string): CartLine[] {
  const existing = lines.find((line) => line.productId === productId);
  return existing
    ? setQty(lines, productId, existing.qty + 1)
    : [...lines, { productId, qty: 1 }];
}

/** Qty 0 or less removes the line; anything above the API limit is capped. */
function setQty(lines: CartLine[], productId: string, qty: number): CartLine[] {
  if (qty < FieldLimit.QtyMin) {
    return lines.filter((line) => line.productId !== productId);
  }
  const capped = Math.min(Math.floor(qty), FieldLimit.QtyMax);
  return lines.map((line) =>
    line.productId === productId ? { ...line, qty: capped } : line,
  );
}

/**
 * Drops lines whose product is no longer sold. Returns the same array when
 * nothing changes, so React skips the re-render and no effect loops.
 */
function retainOnly(
  lines: CartLine[],
  productIds: ReadonlySet<string>,
): CartLine[] {
  const kept = lines.filter((line) => productIds.has(line.productId));
  return kept.length === lines.length ? lines : kept;
}
