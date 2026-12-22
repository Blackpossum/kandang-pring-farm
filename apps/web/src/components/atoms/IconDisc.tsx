import { cx } from '../../lib/cx';
import { Icon, type IconName } from './Icon';

/** Stitch's round cream icon holders: 28px in phone tiles, 44 and 48px on desktop. */
const SIZE = {
  sm: { disc: 'size-7', icon: 'sm' },
  md: { disc: 'size-11', icon: 'md' },
  lg: { disc: 'size-12', icon: 'lg' },
} as const;

/** A bamboo line icon on a cream disc. Decorative: the text beside it names it. */
export function IconDisc({
  name,
  size = 'md',
}: {
  name: IconName;
  size?: keyof typeof SIZE;
}) {
  const { disc, icon } = SIZE[size];
  return (
    <span
      className={cx(
        'inline-flex shrink-0 items-center justify-center rounded-full bg-cream text-bamboo',
        disc,
      )}
    >
      <Icon name={name} size={icon} />
    </span>
  );
}
