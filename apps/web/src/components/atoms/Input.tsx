import type { InputHTMLAttributes } from 'react';

export const fieldClasses =
  'w-full min-h-12 rounded-input border border-soft-border bg-surface px-4 text-base text-ink placeholder:text-muted/70 focus:border-bamboo aria-[invalid=true]:border-terracotta';

export function Input({
  className = '',
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${fieldClasses} ${className}`} {...props} />;
}
