import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { GAP, type Gap } from './tokens';

const DIRECTION = {
  column: 'flex flex-col',
  row: 'flex flex-row',
  /** Column on phones, row from md up. */
  responsive: 'flex flex-col md:flex-row',
} as const;

const ALIGN = {
  stretch: 'items-stretch',
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  baseline: 'items-baseline',
  /** Start on phones, centered from md up. */
  responsiveCenter: 'items-start md:items-center',
} as const;

const JUSTIFY = {
  start: 'justify-start',
  between: 'justify-between',
} as const;

const SIZE = {
  auto: '',
  grow: 'flex-1',
  screen: 'min-h-dvh',
} as const;

const SCROLL = {
  none: '',
  /** Horizontal scroller that bleeds to the screen edge, no visible bar. */
  x: '-mx-4 overflow-x-auto px-4 pb-1 [scrollbar-width:none]',
} as const;

const VISIBLE = {
  always: '',
  /** Below 1280px only: the hero mini tiles, replaced by the bento from xl. */
  belowXl: 'xl:hidden',
  /** Desktop only: hidden below lg (extra header links). */
  lgUp: 'hidden lg:flex',
} as const;

type StackProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  direction?: keyof typeof DIRECTION;
  gap?: Gap;
  align?: keyof typeof ALIGN;
  justify?: keyof typeof JUSTIFY;
  size?: keyof typeof SIZE;
  scroll?: keyof typeof SCROLL;
  /** Items that do not fit move to the next line whole, instead of breaking their text. */
  wrap?: boolean;
  visible?: keyof typeof VISIBLE;
  children: ReactNode;
};

/** The one flexbox primitive: every row and column in the app is a Stack. */
export function Stack({
  as: Element = 'div',
  direction = 'column',
  gap = 'md',
  align = 'stretch',
  justify = 'start',
  size = 'auto',
  scroll = 'none',
  wrap = false,
  visible = 'always',
  ...rest
}: StackProps) {
  return (
    <Element
      className={cx(
        DIRECTION[direction],
        GAP[gap],
        ALIGN[align],
        JUSTIFY[justify],
        SIZE[size],
        SCROLL[scroll],
        wrap && 'flex-wrap',
        VISIBLE[visible],
      )}
      {...rest}
    />
  );
}
