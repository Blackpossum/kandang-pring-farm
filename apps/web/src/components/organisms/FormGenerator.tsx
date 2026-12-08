import type { ReactNode } from 'react';
import type { FieldConfig, FormValues } from '../../forms/form-types';
import type { FormState } from '../../forms/use-form';
import { Card } from '../atoms/Card';
import { Heading } from '../atoms/Heading';
import { Stack } from '../atoms/Stack';
import { FieldControl } from '../molecules/FieldControl';

type FormGeneratorProps<V extends FormValues> = {
  fields: FieldConfig<V>[];
  form: FormState<V>;
  /** Submit button and anything else under the fields. */
  footer: ReactNode;
};

type FieldGroup<V extends FormValues> = {
  section: string | undefined;
  fields: FieldConfig<V>[];
};

/** Consecutive fields with the same `section` become one group. */
function groupBySection<V extends FormValues>(
  fields: FieldConfig<V>[],
): FieldGroup<V>[] {
  const groups: FieldGroup<V>[] = [];
  for (const field of fields) {
    const last = groups.at(-1);
    if (last && last.section === field.section) {
      last.fields.push(field);
    } else {
      groups.push({ section: field.section, fields: [field] });
    }
  }
  return groups;
}

/**
 * Renders a form from a list of field descriptions, so a form is data
 * (forms/*.ts) plus this one component. Hidden fields are skipped. Fields
 * with a section are drawn in a titled white card, one card per section.
 */
export function FormGenerator<V extends FormValues>({
  fields,
  form,
  footer,
}: FormGeneratorProps<V>) {
  const { values, errors, setFieldValue, handleSubmit } = form;
  const visible = fields.filter((field) => field.visibleWhen?.(values) ?? true);

  function renderFields(group: FieldConfig<V>[]) {
    return group.map((field) => (
      <FieldControl
        key={field.name}
        field={field}
        value={values[field.name] ?? ''}
        error={errors[field.name]}
        onChange={setFieldValue}
      />
    ));
  }

  return (
    // noValidate: our messages replace the browser's own bubbles.
    <form noValidate onSubmit={handleSubmit}>
      <Stack gap="lg">
        {groupBySection(visible).map(({ section, fields: group }) =>
          section ? (
            <Card as="section" key={section} gap="lg" aria-label={section}>
              <Heading level={2} size="title">
                {section}
              </Heading>
              {renderFields(group)}
            </Card>
          ) : (
            <Stack key={group[0]?.name} gap="xl">
              {renderFields(group)}
            </Stack>
          ),
        )}
        {footer}
      </Stack>
    </form>
  );
}
