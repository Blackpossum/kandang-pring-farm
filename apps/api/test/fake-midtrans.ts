import type {
  SnapRequest,
  SnapTransaction,
  VerifiedTransaction,
} from '../src/payments/midtrans.client.js';
import { PaymentGatewayError } from '../src/payments/payments.errors.js';

/**
 * Stands in for MidtransClient (swapped in with overrideProvider), so tests
 * never call Midtrans. Tests decide what the "status API" reports.
 */
export class FakeMidtrans {
  snapFails = false;
  readonly snapRequests: SnapRequest[] = [];
  private readonly transactions = new Map<string, VerifiedTransaction>();

  async createSnapTransaction(request: SnapRequest): Promise<SnapTransaction> {
    this.snapRequests.push(request);
    if (this.snapFails) {
      throw new PaymentGatewayError();
    }
    return {
      token: `token-${request.orderCode}`,
      redirectUrl: `https://fake-midtrans.test/pay/${request.orderCode}`,
    };
  }

  async getTransaction(orderCode: string): Promise<VerifiedTransaction | null> {
    return this.transactions.get(orderCode) ?? null;
  }

  /** What the Midtrans status API will answer for this order from now on. */
  report(
    orderCode: string,
    transaction: { transactionId: string; status: string; grossAmount: number },
  ): void {
    this.transactions.set(orderCode, {
      transactionId: transaction.transactionId,
      transactionStatus: transaction.status,
      fraudStatus: undefined,
      grossAmount: `${transaction.grossAmount}.00`,
      paymentType: 'qris',
    });
  }
}
