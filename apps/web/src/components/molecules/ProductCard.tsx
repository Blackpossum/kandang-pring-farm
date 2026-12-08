import type { ProductDto } from '@kandang-pring/shared';
import { productMedia } from '../../content/product-media';
import { Card } from '../atoms/Card';
import { Heading } from '../atoms/Heading';
import { Photo } from '../atoms/Photo';
import { Text } from '../atoms/Text';
import { AddToCartControl } from './AddToCartControl';
import { StockBadge } from './StockBadge';
import { UnitPrice } from './UnitPrice';

type ProductCardProps = {
  product: ProductDto;
  qtyInCart: number;
  onAdd: (productId: string) => void;
  onQtyChange: (productId: string, qty: number) => void;
};

/** Stitch product card: photo with stock badge, name, one line, price per unit, add control. */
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
  const { photo, alt, blurb } = productMedia(product);
  const soldOut = product.stock <= 0;
  return (
    <Card as="article" padding="product" layout="spread" gap="md">
      <Card.Media
        ratio="product"
        overlay={<StockBadge stock={product.stock} />}
      >
        <Photo src={photo} alt={alt} treatment={soldOut ? 'muted' : 'none'} />
      </Card.Media>
      <Card.Body gap="xs">
        <Heading level={3} size="card">
          {product.name}
        </Heading>
        <Text size="sm" tone="muted">
          {blurb}
        </Text>
      </Card.Body>
      <Card.Footer align="end">
        <UnitPrice
          amount={product.priceIdr}
          unit={product.unit}
          layout="responsive"
        />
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
