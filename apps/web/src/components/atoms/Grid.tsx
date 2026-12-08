import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/cx';

const LAYOUT = {
  /** Product cards: 2 columns on phones, 3 from md up (Stitch). */
  products: 'grid grid-cols-2 items-stretch gap-3.5 md:grid-cols-3 md:gap-6',
  /** Numbered steps: stacked on phones, one row from md up. */
  steps: 'grid gap-3 md:grid-cols-3 md:gap-8',
  /** Feature card and side card: 7 and 5 of 12 columns from lg up. */
  feature: 'grid gap-4 lg:grid-cols-12 lg:gap-6',
  /**
   * Text and a portrait photo inside one card: 7 to 5 from sm up. On phones
   * the photo (last child) moves above the text, as in Stitch mobile.
   */
  split:
    'grid items-center gap-6 sm:grid-cols-[7fr_5fr] max-sm:[&>:last-child]:order-first',
  /** Two equal cards side by side at every width. */
  halves: 'grid grid-cols-2 gap-3 md:gap-6',
  /** Main content plus a 360px summary column from md up. */
  withAside: 'grid gap-6 md:grid-cols-[1fr_360px] md:items-start',
  /** The Stitch desktop bento hero: 12 columns, rows 260, 260 and 120px. */
  bento: 'grid gap-4 lg:grid-cols-12 lg:grid-rows-[260px_260px_120px]',
  /** Two columns of label and value. */
  pairs: 'grid grid-cols-2 gap-x-4 gap-y-2',
} as const;

type GridProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  layout: keyof typeof LAYOUT;
  children: ReactNode;
};

export function Grid({ as: Element = 'div', layout, ...rest }: GridProps) {
  return <Element className={LAYOUT[layout]} {...rest} />;
}

const COL_SPAN = {
  3: 'lg:col-span-3',
  5: 'lg:col-span-5',
  6: 'lg:col-span-6',
  7: 'lg:col-span-7',
  12: 'lg:col-span-12',
  full: 'col-span-full',
} as const;
const ROW_SPAN = { 1: '', 2: 'lg:row-span-2' } as const;

type GridItemProps = {
  colSpan: keyof typeof COL_SPAN;
  rowSpan?: keyof typeof ROW_SPAN;
  /** Only shown from lg up (the desktop bento). */
  desktopOnly?: boolean;
  children: ReactNode;
};

/** A cell of a 12-column Grid; spans apply from lg up, smaller screens stack. */
export function GridItem({
  colSpan,
  rowSpan = 1,
  desktopOnly = false,
  children,
}: GridItemProps) {
  return (
    <div
      className={cx(
        COL_SPAN[colSpan],
        ROW_SPAN[rowSpan],
        desktopOnly ? 'hidden lg:grid' : 'grid',
      )}
    >
      {children}
    </div>
  );
}
