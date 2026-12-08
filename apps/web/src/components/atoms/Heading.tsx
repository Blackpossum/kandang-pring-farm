import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { TEXT_TONE, type TextTone } from './tokens';

const SIZE = {
  hero: 'font-display text-hero-mobile font-extrabold md:text-[64px] md:leading-none',
  section:
    'font-display text-section-mobile font-extrabold md:text-section-desktop',
  title: 'font-display text-xl leading-tight font-bold',
  card: 'font-display text-base leading-snug font-bold',
} as const;

type HeadingProps = HTMLAttributes<HTMLHeadingElement> & {
  /** Document outline level; independent of how big it looks. */
  level: 1 | 2 | 3;
  size: keyof typeof SIZE;
  tone?: TextTone;
  children: ReactNode;
};

export function Heading({ level, size, tone = 'ink', ...rest }: HeadingProps) {
  const Element = `h${level}` as const;
  return <Element className={cx(SIZE[size], TEXT_TONE[tone])} {...rest} />;
}
