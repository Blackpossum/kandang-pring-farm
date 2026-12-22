import type { ReactNode } from 'react';

/**
 * Keeps its content on the bottom edge of the screen: centered on phones, on
 * the right from md up (the Stitch floating cart pill). Sticky, not fixed, so
 * as the last child of the page it stops above the footer.
 */
export function Floating({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-4 z-40 mx-auto mb-4 w-fit md:mr-6 md:bottom-5">
      {children}
    </div>
  );
}
