import { Link, type LinkProps } from 'react-router';
import {
  type ButtonSize,
  type ButtonVariant,
  buttonClasses,
} from './button-styles';

type ButtonLinkProps = LinkProps & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={buttonClasses(variant, size, className)} {...props} />
  );
}
