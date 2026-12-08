import { Outlet } from 'react-router';
import { SkipLink } from '../components/atoms/SkipLink';
import { Stack } from '../components/atoms/Stack';
import { DemoBanner } from '../components/organisms/DemoBanner';
import { SiteFooter } from '../components/organisms/SiteFooter';
import { SiteHeader } from '../components/organisms/SiteHeader';
import { ScrollToTop } from './ScrollToTop';

const MAIN_ID = 'konten';

export function MainLayout() {
  return (
    <Stack gap="none" size="screen">
      <SkipLink target={MAIN_ID}>Langsung ke konten</SkipLink>
      <ScrollToTop />
      <DemoBanner />
      <SiteHeader />
      <Stack as="main" id={MAIN_ID} gap="none" size="grow">
        <Outlet />
      </Stack>
      <SiteFooter />
    </Stack>
  );
}
