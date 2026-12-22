import type { ElementType, ReactNode } from 'react';
import { cx } from '../../lib/cx';

const TONE = {
  surface: 'bg-surface border-b border-soft-border',
  cream: 'bg-cream border-t border-soft-border',
  ink: 'bg-ink text-surface',
} as const;

type BarProps = {
  as?: ElementType;
  tone: keyof typeof TONE;
  sticky?: boolean;
  children: ReactNode;
};

/** A full-width band: header, footer, announcement strip. */
export function Bar({
  as: Element = 'div',
  tone,
  sticky = false,
  children,
}: BarProps) {
  return (
    <Element className={cx(TONE[tone], sticky && 'sticky top-0 z-40')}>
      {children}
    </Element>
  );
}
