import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { GAP, type Gap } from './tokens';

type ListProps = HTMLAttributes<HTMLUListElement> & {
  gap?: Gap;
  children: ReactNode;
};

/** A vertical list; each child is a List.Item. */
export function List({ gap = 'sm', ...rest }: ListProps) {
  return <ul className={cx('flex flex-col', GAP[gap])} {...rest} />;
}

const ITEM = {
  /** Label left, value right, on one baseline (line items, totals). */
  row: 'flex items-baseline justify-between gap-3',
  /** Label left, badge right, centered on each other (stock rows). */
  center: 'flex items-center justify-between gap-3',
  /** A dot (or icon) then text, as in the Untuk Peternak bullets. */
  bullet: 'flex items-center gap-2',
  /** Free content (cards inside a list). */
  block: '',
} as const;

type ListItemProps = {
  layout?: keyof typeof ITEM;
  divided?: boolean;
  children: ReactNode;
};

function ListItem({
  layout = 'row',
  divided = false,
  children,
}: ListItemProps) {
  return (
    <li
      className={cx(
        ITEM[layout],
        divided && 'border-t border-soft-border pt-3',
      )}
    >
      {children}
    </li>
  );
}

List.Item = ListItem;
