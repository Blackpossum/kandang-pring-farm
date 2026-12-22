import type { ProductDto } from '@kandang-pring/shared';
import { Card } from '../atoms/Card';
import { IconDisc } from '../atoms/IconDisc';
import { Link } from '../atoms/Link';
import { Stack } from '../atoms/Stack';
import { StockBadge } from './StockBadge';
import { UnitPrice } from './UnitPrice';

/** Bento tile with one product's live price and stock. */
export function PriceTile({
  product,
  to,
}: {
  product: ProductDto;
  to: string;
}) {
  return (
    <Card radius="photo" layout="spread">
      <Stack direction="row" justify="between" align="start">
        <IconDisc name="tag" />
        <StockBadge stock={product.stock} />
      </Stack>
      <Stack gap="none" align="start">
        <Link look={{ appearance: 'subtle' }} to={to}>
          {product.name} →
        </Link>
        <UnitPrice
          amount={product.priceIdr}
          unit={product.unit}
          size="display"
          layout="inline"
        />
      </Stack>
    </Card>
  );
}
