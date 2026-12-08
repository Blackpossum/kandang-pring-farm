import { Bar } from '../atoms/Bar';
import { Container } from '../atoms/Container';
import { Logo } from '../atoms/Logo';
import { Stack } from '../atoms/Stack';
import { Text } from '../atoms/Text';

/** The cream footer. The year follows the clock, so it never goes stale. */
export function SiteFooter() {
  return (
    <Bar as="footer" tone="cream">
      <Container spacing="footer">
        <Stack
          direction="responsive"
          justify="between"
          align="responsiveCenter"
          gap="md"
        >
          <Stack gap="xs">
            <Logo tagline />
            <Text size="sm" tone="muted">
              Peternakan kecil Ayam Kampung KUB di Boyolali, Jawa Tengah.
            </Text>
          </Stack>
          <Text size="sm" tone="muted">
            Situs demo. Pembayaran memakai Midtrans sandbox.
          </Text>
          <Text size="sm" tone="muted">
            © {new Date().getFullYear()} Kandang Pring Farm
          </Text>
        </Stack>
      </Container>
    </Bar>
  );
}
