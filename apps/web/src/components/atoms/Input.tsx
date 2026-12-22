import type { InputHTMLAttributes } from 'react';
import { FIELD } from './field-styles';

export function Input(
  props: Omit<InputHTMLAttributes<HTMLInputElement>, 'className'>,
) {
  return <input className={FIELD} {...props} />;
}
