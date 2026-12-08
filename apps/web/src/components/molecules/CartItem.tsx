import type { ProductDto } from '@kandang-pring/shared';
import { Price } from '../atoms/Price';
import { QuantityStepper } from './QuantityStepper';
import { StockBadge } from './StockBadge';

type CartItemProps = {
  product: ProductDto;
  qty: number;
  onQtyChange: (qty: number) => void;
  onRemove: () => void;
};

export function CartItem({
  product,
  qty,
  onQtyChange,
  onRemove,
}: CartItemProps) {
  const tooMany = qty > product.stock;
  return (
    <li className="flex flex-col gap-3 rounded-card bg-surface p-4 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col items-start gap-1">
          <h3 className="font-display text-base font-bold text-ink">
            {product.name}
          </h3>
          <p className="text-sm text-muted">
            <Price amount={product.priceIdr} size="sm" /> / {product.unit}
          </p>
          <StockBadge stock={product.stock} />
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="min-h-11 shrink-0 px-2 text-sm font-semibold text-terracotta-text underline-offset-2 hover:underline"
        >
          Hapus
        </button>
      </div>
      <div className="flex items-center justify-between gap-3">
        <QuantityStepper
          value={qty}
          max={product.stock}
          onChange={onQtyChange}
          label={product.name}
        />
        <Price amount={product.priceIdr * qty} />
      </div>
      {tooMany ? (
        <p role="alert" className="text-sm font-semibold text-terracotta-text">
          Stok tinggal {product.stock}. Kurangi jumlahnya sebelum checkout.
        </p>
      ) : null}
    </li>
  );
}
