import type { ElementType, HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { GAP, type Gap } from './tokens';

const TONE = {
  surface: 'bg-surface',
  outlined: 'bg-surface border border-soft-border',
  bamboo: 'bg-bamboo text-surface',
  /** The one dark feature card (Untuk Peternak). */
  ink: 'bg-ink text-surface',
  cream: 'bg-cream',
  /** White note with the thin bamboo rule on its left edge. */
  note: 'bg-surface border-l-4 border-l-bamboo',
} as const;

const PADDING = {
  none: '',
  sm: 'p-3',
  /** Product card: 12px in the phone grid, 20px from md up. */
  product: 'p-3 md:p-5',
  md: 'p-5',
  /** Wide bento strip: more room left and right than top and bottom. */
  strip: 'px-5 py-4 lg:px-7 lg:py-5',
  lg: 'p-6 md:p-8',
  xl: 'p-5 lg:p-12',
} as const;
const RADIUS = { card: 'rounded-card', photo: 'rounded-photo' } as const;
const WIDTH = {
  auto: '',
  /**
   * Fixed 150px tile in a sideways swipe row on phones (Stitch mobile hero);
   * from md up the tiles fit, so they share the row equally instead.
   */
  mini: 'w-[150px] shrink-0 md:w-auto md:flex-1',
} as const;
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
  width?: keyof typeof WIDTH;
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
  width = 'auto',
  gap = 'md',
  elevated = true,
  ...rest
}: CardProps) {
  return (
    <Element
      className={cx(
        'relative isolate overflow-hidden',
        TONE[tone],
        PADDING[padding],
        RADIUS[radius],
        LAYOUT[layout],
        WIDTH[width],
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

const MEDIA_RATIO = {
  square: 'aspect-square',
  /** Product photo: square in the phone grid, 4:3 from md up (Stitch). */
  product: 'aspect-square md:aspect-[4/3]',
} as const;

/** Photo or art area on cream, with an optional badge in the top-left corner. */
function CardMedia({
  overlay,
  ratio = 'square',
  children,
}: {
  overlay?: ReactNode;
  ratio?: keyof typeof MEDIA_RATIO;
  children: ReactNode;
}) {
  return (
    <div
      className={cx(
        'relative flex items-center justify-center overflow-hidden rounded-photo bg-cream',
        MEDIA_RATIO[ratio],
      )}
    >
      {children}
      {overlay ? (
        <span className="absolute top-2 left-2 rounded-pill shadow-chip md:top-3 md:left-3">
          {overlay}
        </span>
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

/**
 * Bottom row: usually a price or total on the left, actions on the right.
 * It wraps, because a price plus a stepper is wider than a phone grid card.
 */
function CardFooter({
  align = 'center',
  children,
}: {
  align?: keyof typeof FOOTER_ALIGN;
  children: ReactNode;
}) {
  return (
    <div
      className={cx(
        'flex flex-wrap justify-between gap-2',
        FOOTER_ALIGN[align],
      )}
    >
      {children}
    </div>
  );
}

Card.Header = CardHeader;
Card.Media = CardMedia;
Card.Body = CardBody;
Card.Footer = CardFooter;
