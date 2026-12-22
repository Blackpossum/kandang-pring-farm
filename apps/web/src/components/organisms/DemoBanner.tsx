import { Bar } from '../atoms/Bar';
import { Container } from '../atoms/Container';
import { Link } from '../atoms/Link';
import { Text } from '../atoms/Text';

const SANDBOX_GUIDE =
  'https://docs.midtrans.com/docs/testing-payment-on-sandbox';

/** Always visible: nothing on this site charges real money. */
export function DemoBanner() {
  return (
    <Bar tone="ink">
      <Container spacing="bar">
        <Text size="sm" tone="inverse" align="center">
          <Text as="strong" size="sm" tone="lime" weight="bold">
            Mode demo (sandbox).
          </Text>{' '}
          <Text as="span" size="sm" tone="inverse" wideOnly>
            Pembayaran memakai simulator Midtrans, bukan uang sungguhan.{' '}
          </Text>
          <Link look={{ appearance: 'inline' }} href={SANDBOX_GUIDE} external>
            Cara bayar di sandbox
          </Link>
        </Text>
      </Container>
    </Bar>
  );
}
