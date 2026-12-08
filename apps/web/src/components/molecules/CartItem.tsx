import type { ProductDto } from '@kandang-pring/shared';
import { Button } from '../atoms/Button';
import { Card } from '../atoms/Card';
import { Heading } from '../atoms/Heading';
import { Price } from '../atoms/Price';
import { Text } from '../atoms/Text';
import { QuantityStepper } from './QuantityStepper';
import { StockBadge } from './StockBadge';
import { UnitPrice } from './UnitPrice';

type CartItemProps = {
  product: ProductDto;
  qty: number;
  onQtyChange: (productId: string, qty: number) => void;
  onRemove: (productId: string) => void;
};

export function CartItem({
  product,
  qty,
  onQtyChange,
  onRemove,
}: CartItemProps) {
  const tooMany = qty > product.stock;
  function handleQtyChange(next: number) {
    onQtyChange(product.id, next);
  }
  function handleRemove() {
    onRemove(product.id);
  }
  return (
    <Card as="li">
      <Card.Header>
        <Card.Body>
          <Heading level={3} size="card">
            {product.name}
          </Heading>
          <UnitPrice
            amount={product.priceIdr}
            unit={product.unit}
            size="sm"
            layout="inline"
          />
          <StockBadge stock={product.stock} />
        </Card.Body>
        <Button variant="ghost" size="sm" onClick={handleRemove}>
          Hapus
        </Button>
      </Card.Header>
      <Card.Footer>
        <QuantityStepper
          value={qty}
          max={product.stock}
          onChange={handleQtyChange}
          label={product.name}
        />
        <Price amount={product.priceIdr * qty} />
      </Card.Footer>
      {tooMany ? (
        <Text role="alert" size="sm" tone="danger" weight="semibold">
          Stok tinggal {product.stock}. Kurangi jumlahnya sebelum checkout.
        </Text>
      ) : null}
    </Card>
  );
}
