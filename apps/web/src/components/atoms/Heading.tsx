import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { TEXT_TONE, type TextTone } from './tokens';

/** Sizes as Stitch sets them: 34px hero on phones, 64px on desktop. */
const SIZE = {
  hero: 'font-display text-[34px] leading-[1.1] font-extrabold tracking-tight lg:text-[64px] lg:leading-none',
  section: 'font-display text-section-mobile font-bold md:text-section-desktop',
  /** Banners and feature cards (Untuk Peternak, lokasi). */
  subsection: 'font-display text-2xl leading-tight font-bold',
  title: 'font-display text-xl leading-tight font-bold',
  /** Product card: 16px in the 2-column phone grid, 20px from md up. */
  card: 'font-display text-base leading-snug font-bold md:text-xl md:leading-tight',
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
