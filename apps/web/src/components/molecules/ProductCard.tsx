import type { ProductDto } from '@kandang-pring/shared';
import { PRODUCT_ART } from '../../content/product-art';
import { Card } from '../atoms/Card';
import { Heading } from '../atoms/Heading';
import { Illustration } from '../atoms/Illustration';
import { AddToCartControl } from './AddToCartControl';
import { StockBadge } from './StockBadge';
import { UnitPrice } from './UnitPrice';

type ProductCardProps = {
  product: ProductDto;
  qtyInCart: number;
  onAdd: (productId: string) => void;
  onQtyChange: (productId: string, qty: number) => void;
};

/** Stitch product card: art with stock badge, name, price per unit, add control. */
export function ProductCard({
  product,
  qtyInCart,
  onAdd,
  onQtyChange,
}: ProductCardProps) {
  function handleAdd() {
    onAdd(product.id);
  }
  function handleQtyChange(qty: number) {
    onQtyChange(product.id, qty);
  }
  const art = product.stock <= 0 ? 'outOfStock' : PRODUCT_ART[product.category];
  return (
    <Card as="article" padding="sm" layout="spread">
      <Card.Media overlay={<StockBadge stock={product.stock} />}>
        <Illustration name={art} size="fill" />
      </Card.Media>
      <Card.Body>
        <Heading level={3} size="card">
          {product.name}
        </Heading>
      </Card.Body>
      <Card.Footer align="end">
        <UnitPrice amount={product.priceIdr} unit={product.unit} />
        <AddToCartControl
          product={product}
          qtyInCart={qtyInCart}
          onAdd={handleAdd}
          onQtyChange={handleQtyChange}
        />
      </Card.Footer>
    </Card>
  );
}
