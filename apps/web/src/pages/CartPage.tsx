import { WebRoute } from '@kandang-pring/shared';
import { Container } from '../components/atoms/Container';
import { Grid } from '../components/atoms/Grid';
import { Link } from '../components/atoms/Link';
import { List } from '../components/atoms/List';
import { Stack } from '../components/atoms/Stack';
import { Text } from '../components/atoms/Text';
import { CartItem } from '../components/molecules/CartItem';
import { EmptyState } from '../components/molecules/EmptyState';
import { SectionHeader } from '../components/molecules/SectionHeader';
import { CartSummary } from '../components/organisms/CartSummary';
import { QueryState } from '../components/organisms/QueryState';
import { useCart } from '../cart/use-cart';
import { useCartView } from '../cart/use-cart-view';
import { usePageTitle } from './use-page-title';

export function CartPage() {
  usePageTitle('Keranjang');
  const { setQty, remove } = useCart();
  const { rows, subtotalIdr, overStock, products } = useCartView();
  function retry() {
    void products.refetch();
  }

  return (
    <Container spacing="page">
      <Stack gap="xl">
        <SectionHeader eyebrow="Keranjang" title="Pesananmu" level={1} />
        <QueryState
          isPending={products.isPending}
          error={products.error}
          onRetry={retry}
        >
          {rows.length === 0 ? (
            <EmptyState
              illustration="emptyCart"
              message="Keranjang masih kosong."
              action={
                <Link look={{ appearance: 'button' }} to={WebRoute.Catalog}>
                  Lihat produk
                </Link>
              }
            />
          ) : (
            <Grid layout="withAside">
              <List gap="md" aria-label="Isi keranjang">
                {rows.map(({ product, qty }) => (
                  <CartItem
                    key={product.id}
                    product={product}
                    qty={qty}
                    onQtyChange={setQty}
                    onRemove={remove}
                  />
                ))}
              </List>
              <CartSummary rows={rows} subtotalIdr={subtotalIdr}>
                {overStock ? (
                  <Text role="alert" size="sm" tone="danger" weight="semibold">
                    Ada jumlah yang melebihi stok. Sesuaikan dulu sebelum
                    lanjut.
                  </Text>
                ) : null}
                <Link
                  look={{
                    appearance: 'button',
                    variant: 'accent',
                    fullWidth: true,
                  }}
                  to={WebRoute.Checkout}
                  aria-disabled={overStock || undefined}
                  tabIndex={overStock ? -1 : undefined}
                >
                  Lanjut ke checkout
                </Link>
              </CartSummary>
            </Grid>
          )}
        </QueryState>
      </Stack>
    </Container>
  );
}
