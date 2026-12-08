import type { TextareaHTMLAttributes } from 'react';
import { fieldClasses } from './Input';

export function TextArea({
  className = '',
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={`${fieldClasses} py-3 ${className}`}
      rows={3}
      {...props}
    />
  );
}
