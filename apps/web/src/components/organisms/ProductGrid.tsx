import type { ProductDto } from '@kandang-pring/shared';
import { useCart } from '../../cart/use-cart';
import { Grid } from '../atoms/Grid';
import { ProductCard } from '../molecules/ProductCard';

/** Connects product cards to the cart. */
export function ProductGrid({ products }: { products: ProductDto[] }) {
  const { qtyOf, add, setQty } = useCart();
  return (
    <Grid layout="products">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          qtyInCart={qtyOf(product.id)}
          onAdd={add}
          onQtyChange={setQty}
        />
      ))}
    </Grid>
  );
}
