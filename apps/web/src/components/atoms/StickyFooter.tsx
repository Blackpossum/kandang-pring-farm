import type { ReactNode } from 'react';

/**
 * A white bar that stays on the bottom edge of the screen while its parent
 * (the checkout form) is in view: the Stitch "Total + Kirim" bar. Sticky,
 * not fixed, so it never covers the page footer.
 */
export function StickyFooter({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-30 -mx-4 border-t border-soft-border bg-surface px-4 py-3 shadow-card md:mx-0 md:rounded-card md:border-t-0">
      {children}
    </div>
  );
}
