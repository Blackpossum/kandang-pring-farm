import { Outlet } from 'react-router';
import { DemoBanner } from '../components/organisms/DemoBanner';
import { SiteFooter } from '../components/organisms/SiteFooter';
import { SiteHeader } from '../components/organisms/SiteHeader';
import { ScrollToTop } from './ScrollToTop';

export function MainLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-cream text-ink">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-pill focus:bg-surface focus:px-4 focus:py-2"
      >
        Langsung ke konten
      </a>
      <ScrollToTop />
      <DemoBanner />
      <SiteHeader />
      <main id="konten" className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}
