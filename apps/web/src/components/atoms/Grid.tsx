import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/cx';

const LAYOUT = {
  /** Product cards: 2 columns on phones, 3 then 4 on wider screens. */
  products:
    'grid grid-cols-2 items-stretch gap-3.5 md:grid-cols-3 md:gap-5 lg:grid-cols-4',
  /** Main content plus a 360px summary column from md up. */
  withAside: 'grid gap-6 md:grid-cols-[1fr_360px] md:items-start',
  /** The Stitch bento hero: 12 columns, two tall rows. */
  bento: 'grid gap-3 md:grid-cols-12 md:grid-rows-[240px_240px_auto] md:gap-4',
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
  3: 'md:col-span-3',
  6: 'md:col-span-6',
  12: 'md:col-span-12',
} as const;
const ROW_SPAN = { 1: '', 2: 'md:row-span-2' } as const;

type GridItemProps = {
  colSpan: keyof typeof COL_SPAN;
  rowSpan?: keyof typeof ROW_SPAN;
  /** Only shown from md up (decorative tiles). */
  desktopOnly?: boolean;
  children: ReactNode;
};

/** A cell of a 12-column Grid; spans apply from md up, phones stack. */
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
        desktopOnly ? 'hidden md:grid' : 'grid',
      )}
    >
      {children}
    </div>
  );
}
