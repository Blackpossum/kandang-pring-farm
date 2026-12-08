import type { ReactNode } from 'react';
import type { FieldConfig, FormValues } from '../../forms/form-types';
import type { FormState } from '../../forms/use-form';
import { Stack } from '../atoms/Stack';
import { FieldControl } from '../molecules/FieldControl';

type FormGeneratorProps<V extends FormValues> = {
  fields: FieldConfig<V>[];
  form: FormState<V>;
  /** Submit button and anything else under the fields. */
  footer: ReactNode;
};

/**
 * Renders a form from a list of field descriptions, so a form is data
 * (forms/*.ts) plus this one component. Hidden fields are skipped.
 */
export function FormGenerator<V extends FormValues>({
  fields,
  form,
  footer,
}: FormGeneratorProps<V>) {
  const { values, errors, setFieldValue, handleSubmit } = form;
  const visible = fields.filter((field) => field.visibleWhen?.(values) ?? true);
  return (
    // noValidate: our messages replace the browser's own bubbles.
    <form noValidate onSubmit={handleSubmit}>
      <Stack gap="xl">
        {visible.map((field) => (
          <FieldControl
            key={field.name}
            field={field}
            value={values[field.name] ?? ''}
            error={errors[field.name]}
            onChange={setFieldValue}
          />
        ))}
        {footer}
      </Stack>
    </form>
  );
}
