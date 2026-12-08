import { cx } from '../../lib/cx';

const RATIO = {
  /** Fills its parent (bento tile, card media, hero background). */
  fill: 'size-full',
  /** Landscape on phones, portrait beside text from sm up (Untuk Peternak). */
  feature: 'aspect-[4/3] w-full sm:aspect-[3/4]',
} as const;

const TREATMENT = {
  none: '',
  /** Sold out: the photo stays, drained of color. */
  muted: 'grayscale opacity-60',
} as const;

type PhotoProps = {
  src: string;
  alt: string;
  ratio?: keyof typeof RATIO;
  treatment?: keyof typeof TREATMENT;
  /** Above the fold: load right away instead of lazily. */
  priority?: boolean;
};

/**
 * A farm photo from the Stitch design, cropped to fill its box. The files
 * are 960x717 (or 717x960) WebP at quality 74, so the width and height below keep the
 * layout from jumping while they load.
 */
export function Photo({
  src,
  alt,
  ratio = 'fill',
  treatment = 'none',
  priority = false,
}: PhotoProps) {
  return (
    <img
      src={src}
      alt={alt}
      width={960}
      height={717}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      className={cx('object-cover', RATIO[ratio], TREATMENT[treatment])}
    />
  );
}
