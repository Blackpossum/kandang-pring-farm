import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { GAP, type Gap } from './tokens';

const TONE = {
  surface: 'bg-surface',
  outlined: 'bg-surface border border-soft-border',
  bamboo: 'bg-bamboo text-surface',
  cream: 'bg-cream',
} as const;

const PADDING = {
  none: '',
  sm: 'p-3',
  md: 'p-5',
  lg: 'p-6 md:p-8',
  xl: 'p-6 md:p-12',
} as const;
const RADIUS = { card: 'rounded-card', photo: 'rounded-photo' } as const;
const LAYOUT = {
  column: 'flex flex-col',
  /** Content spread top to bottom, footer pinned to the bottom. */
  spread: 'flex flex-col justify-between',
  center: 'flex items-center justify-center',
} as const;

type CardProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  tone?: keyof typeof TONE;
  padding?: keyof typeof PADDING;
  radius?: keyof typeof RADIUS;
  layout?: keyof typeof LAYOUT;
  gap?: Gap;
  elevated?: boolean;
  children: ReactNode;
};

/**
 * The rounded container of the Stitch design. Compose it from its parts:
 * <Card><Card.Media/><Card.Body/><Card.Footer/></Card>.
 */
export function Card({
  as: Element = 'div',
  tone = 'surface',
  padding = 'md',
  radius = 'card',
  layout = 'column',
  gap = 'md',
  elevated = true,
  ...rest
}: CardProps) {
  return (
    <Element
      className={cx(
        'relative overflow-hidden',
        TONE[tone],
        PADDING[padding],
        RADIUS[radius],
        LAYOUT[layout],
        GAP[gap],
        elevated && 'shadow-card',
      )}
      {...rest}
    />
  );
}

/** Title row: content on the left, an action (close, remove) on the right. */
function CardHeader({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">{children}</div>
  );
}

/** Square art area on cream, with an optional badge in the top-left corner. */
function CardMedia({
  overlay,
  children,
}: {
  overlay?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-photo bg-cream">
      {children}
      {overlay ? (
        <span className="absolute top-2 left-2">{overlay}</span>
      ) : null}
    </div>
  );
}

/** Main content, stacked and left-aligned, taking the free height. */
function CardBody({
  gap = 'xs',
  children,
}: {
  gap?: Gap;
  children: ReactNode;
}) {
  return (
    <div className={cx('flex flex-1 flex-col items-start', GAP[gap])}>
      {children}
    </div>
  );
}

const FOOTER_ALIGN = { end: 'items-end', center: 'items-center' } as const;

/** Bottom row: usually a price or total on the left, actions on the right. */
function CardFooter({
  align = 'center',
  children,
}: {
  align?: keyof typeof FOOTER_ALIGN;
  children: ReactNode;
}) {
  return (
    <div className={cx('flex justify-between gap-2', FOOTER_ALIGN[align])}>
      {children}
    </div>
  );
}

Card.Header = CardHeader;
Card.Media = CardMedia;
Card.Body = CardBody;
Card.Footer = CardFooter;
