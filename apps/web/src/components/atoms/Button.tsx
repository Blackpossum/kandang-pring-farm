import type { ButtonHTMLAttributes } from 'react';
import { type ButtonLook, buttonClasses } from './button-styles';

type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> &
  ButtonLook;

export function Button({
  variant,
  size,
  fullWidth,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, fullWidth })}
      {...rest}
    />
  );
}
