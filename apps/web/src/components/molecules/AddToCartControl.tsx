import type { ProductDto } from '@kandang-pring/shared';
import { IconButton } from '../atoms/IconButton';
import { QuantityStepper } from './QuantityStepper';

type AddToCartControlProps = {
  product: ProductDto;
  qtyInCart: number;
  onAdd: () => void;
  onQtyChange: (qty: number) => void;
};

/** A round "+" until the product is in the cart, then a stepper. Nothing when sold out. */
export function AddToCartControl({
  product,
  qtyInCart,
  onAdd,
  onQtyChange,
}: AddToCartControlProps) {
  if (product.stock <= 0) return null;
  if (qtyInCart > 0) {
    return (
      <QuantityStepper
        value={qtyInCart}
        max={product.stock}
        onChange={onQtyChange}
        label={product.name}
        size="sm"
      />
    );
  }
  return (
    <IconButton
      icon="plus"
      label={`Tambah ${product.name} ke keranjang`}
      onClick={onAdd}
    />
  );
}
