import type { LabelHTMLAttributes } from 'react';

export function Label(
  props: Omit<LabelHTMLAttributes<HTMLLabelElement>, 'className'>,
) {
  return <label className="text-sm font-bold text-ink" {...props} />;
}
