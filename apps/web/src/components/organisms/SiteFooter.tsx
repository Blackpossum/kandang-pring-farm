import { Bar } from '../atoms/Bar';
import { Container } from '../atoms/Container';
import { Logo } from '../atoms/Logo';
import { Stack } from '../atoms/Stack';
import { Text } from '../atoms/Text';

export function SiteFooter() {
  return (
    <Bar as="footer" tone="cream">
      <Container spacing="footer">
        <Stack direction="responsive" justify="between" gap="md">
          <Stack gap="xs">
            <Logo />
            <Text size="sm" tone="muted">
              Peternakan ayam KUB keluarga di Boyolali, Jawa Tengah.
            </Text>
          </Stack>
          <Text size="sm" tone="muted">
            Situs demo. Pembayaran memakai Midtrans sandbox.
          </Text>
        </Stack>
      </Container>
    </Bar>
  );
}
