import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { TEXT_TONE, type TextTone } from './tokens';

const SIZE = {
  /** Keep the parent's size (a highlighted word inside a heading). */
  inherit: '',
  xs: 'text-xs',
  sm: 'text-sm',
  md: 'text-base',
  lead: 'text-base md:text-lg',
  lg: 'text-lg',
} as const;

const WEIGHT = {
  regular: 'font-normal',
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold',
  inherit: '',
} as const;

const ALIGN = { start: 'text-start', center: 'text-center' } as const;

type TextProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  size?: keyof typeof SIZE;
  tone?: TextTone;
  weight?: keyof typeof WEIGHT;
  align?: keyof typeof ALIGN;
  /** Digits of equal width, for prices and codes. */
  numeric?: boolean;
  /** Hidden on phones, shown inline from sm up (secondary copy). */
  wideOnly?: boolean;
  children: ReactNode;
};

/** All body copy. Pick meaning (tone, size), never raw classes. */
export function Text({
  as: Element = 'p',
  size = 'md',
  tone = 'ink',
  weight = 'regular',
  align = 'start',
  numeric = false,
  wideOnly = false,
  ...rest
}: TextProps) {
  return (
    <Element
      className={cx(
        SIZE[size],
        TEXT_TONE[tone],
        WEIGHT[weight],
        ALIGN[align],
        numeric && 'tabular-nums',
        wideOnly && 'hidden sm:inline',
      )}
      {...rest}
    />
  );
}
