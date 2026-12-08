import type { ButtonHTMLAttributes } from 'react';
import {
  type ButtonVariant,
  type IconButtonSize,
  iconButtonClasses,
} from './button-styles';
import { Icon, type IconName } from './Icon';

type IconButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'className' | 'children'
> & {
  icon: IconName;
  /** Required: an icon alone has no accessible name. */
  label: string;
  variant?: ButtonVariant;
  size?: IconButtonSize;
};

/** Button + Icon: the round controls (add, plus, minus, close). */
export function IconButton({
  icon,
  label,
  variant = 'primary',
  size = 'md',
  type = 'button',
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={iconButtonClasses(variant, size)}
      {...rest}
    >
      <Icon name={icon} size={size === 'sm' ? 'sm' : 'md'} />
    </button>
  );
}
