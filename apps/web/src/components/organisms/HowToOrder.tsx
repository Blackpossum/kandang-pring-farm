import { HomeSection } from '../../content/home-sections';
import { Container } from '../atoms/Container';
import { Grid } from '../atoms/Grid';
import { Stack } from '../atoms/Stack';
import { FulfilmentCard } from '../molecules/FulfilmentCard';
import { OrderStep } from '../molecules/OrderStep';
import { SectionHeader } from '../molecules/SectionHeader';

const HEADING_ID = 'cara-pesan-judul';

/** The real checkout in three steps; step 3 is Midtrans, not WhatsApp. */
const STEPS = [
  'Pilih produk',
  'Isi data & cara terima',
  'Bayar aman lewat Midtrans',
] as const;

/** "Cara pesan": three numbered steps, then pickup and delivery side by side. */
export function HowToOrder() {
  return (
    <Container
      as="section"
      spacing="section"
      id={HomeSection.HowToOrder}
      aria-labelledby={HEADING_ID}
    >
      <Stack gap="xl">
        <SectionHeader
          eyebrow="Alur pemesanan"
          title="Cara pesan"
          id={HEADING_ID}
        />
        <Grid as="ol" layout="steps">
          {STEPS.map((label, index) => (
            <OrderStep key={label} n={index + 1} label={label} />
          ))}
        </Grid>
        <Grid layout="halves">
          <FulfilmentCard
            illustration="pickup"
            tag="Gratis"
            title="Ambil di kandang"
            description="Datang langsung ke kandang Boyolali sesuai jadwal yang disepakati."
            summary="Langsung di Boyolali"
          />
          <FulfilmentCard
            illustration="delivery"
            tag="Kurir kandang"
            title="Diantar motor"
            description="Kurir kandang mengantar langsung ke rumah atau warung area Boyolali & Solo."
            summary="Area Boyolali & Solo"
          />
        </Grid>
      </Stack>
    </Container>
  );
}
