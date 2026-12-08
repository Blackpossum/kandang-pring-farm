import type { TextareaHTMLAttributes } from 'react';
import { FIELD } from './field-styles';

export function TextArea({
  rows = 3,
  ...rest
}: Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'>) {
  return <textarea className={`${FIELD} py-3`} rows={rows} {...rest} />;
}
