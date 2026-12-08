import { DomainError } from '../common/domain-error.js';

export class ProductNotFoundError extends DomainError {
  readonly code = 'PRODUCT_NOT_FOUND';

  constructor() {
    super('Produk tidak ditemukan');
  }
}
