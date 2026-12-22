import { Input } from '../atoms/Input';
import { Stack } from '../atoms/Stack';
import { Text } from '../atoms/Text';
import { TextArea } from '../atoms/TextArea';
import {
  type FieldConfig,
  FormFieldType,
  type FormValues,
} from '../../forms/form-types';
import { ChoiceCard } from './ChoiceCard';
import { FormField } from './FormField';
import { fieldMessageId } from '../../forms/field-ids';

type FieldControlProps<V extends FormValues> = {
  field: FieldConfig<V>;
  value: string;
  error?: string;
  onChange: (name: keyof V, value: string) => void;
};

/** Draws one FieldConfig: the right control for its type, wired for accessibility. */
export function FieldControl<V extends FormValues>({
  field,
  value,
  error,
  onChange,
}: FieldControlProps<V>) {
  const describedBy =
    error || field.hint ? fieldMessageId(field.name) : undefined;
  const a11y = {
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
  };

  function handleText(event: { target: { value: string } }) {
    onChange(field.name, event.target.value);
  }
  function handleChoice(choice: string) {
    onChange(field.name, choice);
  }

  switch (field.type) {
    case FormFieldType.ChoiceCards:
      return (
        <Stack as="fieldset" gap="md">
          <Text as="legend" size="sm" weight="bold">
            {field.label}
          </Text>
          {field.options.map((option) => (
            <ChoiceCard
              key={option.value}
              name={field.name}
              option={option}
              checked={value === option.value}
              onSelect={handleChoice}
            />
          ))}
        </Stack>
      );
    case FormFieldType.TextArea:
      return (
        <FormField
          label={field.label}
          htmlFor={field.name}
          error={error}
          hint={field.hint}
        >
          <TextArea
            id={field.name}
            autoComplete={field.autoComplete}
            maxLength={field.maxLength}
            value={value}
            onChange={handleText}
            {...a11y}
          />
        </FormField>
      );
    default:
      return (
        <FormField
          label={field.label}
          htmlFor={field.name}
          error={error}
          hint={field.hint}
        >
          <Input
            id={field.name}
            type={field.type}
            inputMode={field.type === FormFieldType.Tel ? 'tel' : undefined}
            autoComplete={field.autoComplete}
            placeholder={field.placeholder}
            maxLength={field.maxLength}
            value={value}
            onChange={handleText}
            {...a11y}
          />
        </FormField>
      );
  }
}
