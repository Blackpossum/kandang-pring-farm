import type { ReactNode } from 'react';

/**
 * Pins its content above the page: across the bottom on phones, to the
 * bottom-right corner from md up (the Stitch floating cart pill). The empty
 * block keeps the same height free at the end of the page, so the pill
 * never hides the last lines of the footer.
 */
export function Floating({ children }: { children: ReactNode }) {
  return (
    <>
      <div aria-hidden="true" className="h-20" />
      <div className="fixed inset-x-4 bottom-4 z-40 flex justify-center md:inset-x-auto md:right-6 md:bottom-5">
        {children}
      </div>
    </>
  );
}
