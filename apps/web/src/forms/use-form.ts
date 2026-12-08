import { type SyntheticEvent, useState } from 'react';
import type { FormErrors, FormValues, Validator } from './form-types';

type UseFormOptions<V extends FormValues> = {
  initialValues: V;
  validate: Validator<V>;
  onValid: (values: V) => void;
};

export type FormState<V extends FormValues> = {
  values: V;
  errors: FormErrors<V>;
  setFieldValue: (name: keyof V, value: string) => void;
  handleSubmit: (event: SyntheticEvent) => void;
};

/**
 * Values, errors and submit for any form. Validation runs on submit; a field
 * loses its error as soon as it is edited, so the message never lingers.
 */
export function useForm<V extends FormValues>({
  initialValues,
  validate,
  onValid,
}: UseFormOptions<V>): FormState<V> {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<FormErrors<V>>({});

  function setFieldValue(name: keyof V, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  function handleSubmit(event: SyntheticEvent) {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.values(found).every((message) => !message)) {
      onValid(values);
    }
  }

  return { values, errors, setFieldValue, handleSubmit };
}
