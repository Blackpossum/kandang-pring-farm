import type { ReactNode } from 'react';
import { fieldMessageId } from '../../forms/field-ids';
import { Label } from '../atoms/Label';
import { Stack } from '../atoms/Stack';
import { Text } from '../atoms/Text';

type FormFieldProps = {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  children: ReactNode;
};

/** Visible label, the control, then a hint or an error announced to screen readers. */
export function FormField({
  label,
  htmlFor,
  error,
  hint,
  children,
}: FormFieldProps) {
  const message = error ?? hint;
  return (
    <Stack gap="xs">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {message ? (
        <Text
          id={fieldMessageId(htmlFor)}
          role={error ? 'alert' : undefined}
          size="sm"
          tone={error ? 'danger' : 'muted'}
          weight={error ? 'semibold' : 'regular'}
        >
          {message}
        </Text>
      ) : null}
    </Stack>
  );
}
