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
  /**
   * The Stitch desktop bento hero: 12 columns, rows 260, 260 and 120px.
   * From xl (1280px) only: at 1024 its 3-column tiles are too narrow for a
   * price or a product name, so smaller screens get the phone hero.
   */
  bento: 'grid gap-4 xl:grid-cols-12 xl:grid-rows-[260px_260px_120px]',
} as const;

type GridProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  layout: keyof typeof LAYOUT;
  children: ReactNode;
};

export function Grid({ as: Element = 'div', layout, ...rest }: GridProps) {
  return <Element className={LAYOUT[layout]} {...rest} />;
}

/** Written out in full so Tailwind finds the classes. */
const SPAN = {
  /** The feature grid: 7 and 5 of 12 columns from lg up. */
  main: 'lg:col-span-7',
  side: 'lg:col-span-5',
  /** The hero bento: 6 and 3 of 12 columns from xl up. */
  half: 'xl:col-span-6',
  quarter: 'xl:col-span-3',
} as const;

type GridItemProps = {
  span: keyof typeof SPAN;
  /** Two rows high (bento only). */
  tall?: boolean;
  /** Only shown from xl up (desktop bento tiles). */
  desktopOnly?: boolean;
  children: ReactNode;
};

/** A cell of a 12-column Grid; smaller screens stack. */
export function GridItem({
  span,
  tall = false,
  desktopOnly = false,
  children,
}: GridItemProps) {
  return (
    <div
      className={cx(
        SPAN[span],
        tall && 'xl:row-span-2',
        desktopOnly ? 'hidden xl:grid' : 'grid',
      )}
    >
      {children}
    </div>
  );
}
