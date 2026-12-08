import type { ProductDto } from '@kandang-pring/shared';
import { Card } from '../atoms/Card';
import { Dot } from '../atoms/Dot';
import { List } from '../atoms/List';
import { Stack } from '../atoms/Stack';
import { Text } from '../atoms/Text';
import { StockBadge } from './StockBadge';

/** Bento tile listing today's stock for a few products, straight from the API. */
export function StockTodayTile({ products }: { products: ProductDto[] }) {
  return (
    <Card tone="outlined" radius="photo" layout="spread">
      <Stack direction="row" gap="sm" align="center">
        <Dot pulsing />
        <Text as="h2" weight="bold" size="sm">
          Stok hari ini
        </Text>
      </Stack>
      <List aria-label="Stok hari ini">
        {products.map((product) => (
          <List.Item key={product.id} layout="center">
            <Text as="span" size="sm" weight="medium">
              {product.name}
            </Text>
            <StockBadge stock={product.stock} />
          </List.Item>
        ))}
      </List>
    </Card>
  );
}
