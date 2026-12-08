import type { ProductDto } from '@kandang-pring/shared';
import { Card } from '../atoms/Card';
import { List } from '../atoms/List';
import { Text } from '../atoms/Text';
import { StockBadge } from './StockBadge';

/** Bento tile listing today's stock for a few products. */
export function StockTodayTile({ products }: { products: ProductDto[] }) {
  return (
    <Card tone="outlined" radius="photo">
      <Text weight="bold" size="sm">
        Stok hari ini
      </Text>
      <List aria-label="Stok hari ini">
        {products.map((product) => (
          <List.Item key={product.id}>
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
