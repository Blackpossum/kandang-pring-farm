import type { ProductDto } from '@kandang-pring/shared';
import { useCart } from '../../cart/use-cart';
import { ProductCard } from '../molecules/ProductCard';

/** Connects product cards to the cart; 2 columns on phones, 3 to 4 on desktop. */
export function ProductGrid({ products }: { products: ProductDto[] }) {
  const cart = useCart();
  return (
    <div className="grid grid-cols-2 items-stretch gap-3.5 md:grid-cols-3 lg:grid-cols-4 md:gap-5">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          qtyInCart={cart.qtyOf(product.id)}
          onAdd={() => cart.add(product.id)}
          onQtyChange={(qty) => cart.setQty(product.id, qty)}
        />
      ))}
    </div>
  );
}
