import { DomainError } from '../common/domain-error.js';

export class ProductNotFoundError extends DomainError {
  readonly code = 'PRODUCT_NOT_FOUND';

  constructor() {
    super('Produk tidak ditemukan');
  }
}

/** A product in the cart no longer exists or was deactivated. */
export class ProductUnavailableError extends DomainError {
  readonly code = 'PRODUCT_UNAVAILABLE';

  constructor() {
    super('Ada produk di keranjang yang sudah tidak tersedia');
  }
}

export class InsufficientStockError extends DomainError {
  readonly code = 'INSUFFICIENT_STOCK';

  constructor(productName: string) {
    super(`Stok tidak cukup untuk ${productName}`);
  }
}
