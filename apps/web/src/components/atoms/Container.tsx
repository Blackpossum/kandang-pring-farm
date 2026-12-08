import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/cx';

const WIDTH = {
  wide: 'max-w-7xl md:px-8',
  narrow: 'max-w-2xl',
  reading: 'max-w-xl',
} as const;

const SPACING = {
  none: '',
  page: 'py-6 md:py-10',
  hero: 'pt-4 pb-3 lg:pt-10 lg:pb-8',
  section: 'py-6',
  footer: 'py-10',
  /** Header bar: 64px tall on phones, 72px from lg up. */
  bar: 'py-2 lg:py-3',
} as const;

type ContainerProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  width?: keyof typeof WIDTH;
  spacing?: keyof typeof SPACING;
  children: ReactNode;
};

/** Centers content at a readable width with the page gutters. */
export function Container({
  as: Element = 'div',
  width = 'wide',
  spacing = 'none',
  ...rest
}: ContainerProps) {
  return (
    <Element
      className={cx('mx-auto w-full px-4', WIDTH[width], SPACING[spacing])}
      {...rest}
    />
  );
}
