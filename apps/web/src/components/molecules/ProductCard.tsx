import type { ProductCategory, ProductDto } from '@kandang-pring/shared';
import { Illustration, type IllustrationName } from '../atoms/Illustration';
import { Price } from '../atoms/Price';
import { QuantityStepper } from './QuantityStepper';
import { StockBadge } from './StockBadge';

const ART: Record<ProductCategory, IllustrationName> = {
  CARCASS: 'businessPartner',
  EGG: 'freshHarvest',
  BREEDER_SET: 'emptyCart',
  DOC: 'docChicks',
};

type ProductCardProps = {
  product: ProductDto;
  qtyInCart: number;
  onAdd: () => void;
  onQtyChange: (qty: number) => void;
};

/** Borderless Stitch card: art + stock badge, name, price per unit, add or stepper. */
export function ProductCard({
  product,
  qtyInCart,
  onAdd,
  onQtyChange,
}: ProductCardProps) {
  const soldOut = product.stock <= 0;
  return (
    <article className="flex flex-col justify-between gap-2.5 rounded-card bg-surface p-3 shadow-card">
      <div className="flex flex-col gap-2">
        <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-photo bg-cream">
          <Illustration
            name={soldOut ? 'outOfStock' : ART[product.category]}
            className="w-4/5"
          />
          <span className="absolute top-2 left-2">
            <StockBadge stock={product.stock} />
          </span>
        </div>
        <h3 className="font-display text-base leading-snug font-bold text-ink">
          {product.name}
        </h3>
      </div>
      <div className="flex items-end justify-between gap-1 pt-1">
        <div>
          <Price amount={product.priceIdr} />
          <p className="text-sm text-muted">/ {product.unit}</p>
        </div>
        {soldOut ? null : qtyInCart > 0 ? (
          <QuantityStepper
            value={qtyInCart}
            max={product.stock}
            onChange={onQtyChange}
            label={product.name}
            size="sm"
          />
        ) : (
          <button
            type="button"
            onClick={onAdd}
            aria-label={`Tambah ${product.name} ke keranjang`}
            className="flex size-11 shrink-0 items-center justify-center rounded-pill bg-bamboo text-xl font-bold text-surface"
          >
            +
          </button>
        )}
      </div>
    </article>
  );
}
