import { ErrorCode } from '@kandang-pring/shared';
import { DomainError } from '../common/domain-error.js';

export class ProductNotFoundError extends DomainError {
  readonly code = ErrorCode.ProductNotFound;

  constructor() {
    super('Produk tidak ditemukan');
  }
}

/** A product in the cart no longer exists or was deactivated. */
export class ProductUnavailableError extends DomainError {
  readonly code = ErrorCode.ProductUnavailable;

  constructor() {
    super('Ada produk di keranjang yang sudah tidak tersedia');
  }
}

export class InsufficientStockError extends DomainError {
  readonly code = ErrorCode.InsufficientStock;

  constructor(productName: string) {
    super(`Stok tidak cukup untuk ${productName}`);
  }
}

export class SkuTakenError extends DomainError {
  readonly code = ErrorCode.SkuTaken;

  constructor(sku: string) {
    super(`SKU ${sku} is already used by another product`);
  }
}
