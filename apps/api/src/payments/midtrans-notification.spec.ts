import {
  amountMatches,
  expectedSignature,
  hasValidSignature,
  type MidtransNotification,
  parseNotification,
} from './midtrans-notification.js';

const KEY = 'test-signature-key';
const PREVIOUS = 'test-previous-signature-key';
const SERVER_KEY = 'test-server-key';

function signed(
  overrides: Partial<MidtransNotification> = {},
): MidtransNotification {
  const base = {
    order_id: 'KP-20261208-0001',
    status_code: '200',
    gross_amount: '195000.00',
    transaction_id: 'tx-1',
    transaction_status: 'settlement',
  };
  return { ...base, signature_key: expectedSignature(base, KEY), ...overrides };
}

describe('hasValidSignature', () => {
  it('rejects a signature made with the server key', () => {
    const base = signed();
    const withServerKey = expectedSignature(base, SERVER_KEY);
    expect(
      hasValidSignature({ ...base, signature_key: withServerKey }, [KEY]),
    ).toBe(false);
  });

  it('accepts the previous key during a rotation', () => {
    const base = signed();
    const withPrevious = expectedSignature(base, PREVIOUS);
    expect(
      hasValidSignature({ ...base, signature_key: withPrevious }, [
        KEY,
        PREVIOUS,
      ]),
    ).toBe(true);
  });

  it('accepts a correctly signed notification', () => {
    expect(hasValidSignature(signed(), [KEY])).toBe(true);
  });

  it('rejects a tampered amount', () => {
    expect(hasValidSignature(signed({ gross_amount: '1.00' }), [KEY])).toBe(
      false,
    );
  });

  it('rejects a signature made with another key', () => {
    expect(hasValidSignature(signed(), ['other-key'])).toBe(false);
  });

  it('rejects a signature of the wrong length without throwing', () => {
    expect(hasValidSignature(signed({ signature_key: 'abc' }), [KEY])).toBe(
      false,
    );
  });
});

describe('parseNotification', () => {
  it('accepts a payload with extra fields', () => {
    expect(
      parseNotification({ ...signed(), payment_type: 'qris' }),
    ).not.toBeNull();
  });

  it.each([
    null,
    'text',
    {},
    { order_id: 'KP-1' },
    { ...signed(), status_code: 200 },
  ])('rejects %j', (body) => {
    expect(parseNotification(body)).toBeNull();
  });
});

describe('amountMatches', () => {
  it('compares the Midtrans string to whole rupiah', () => {
    expect(amountMatches('195000.00', 195_000)).toBe(true);
    expect(amountMatches('195000.01', 195_000)).toBe(false);
    expect(amountMatches('not a number', 195_000)).toBe(false);
  });
});
