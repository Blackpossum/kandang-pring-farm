import type { ValueOf } from '@kandang-pring/shared';
import type { HTMLInputAutoCompleteAttribute } from 'react';
import type { ChoiceOption } from '../components/molecules/ChoiceCard';

/** The kinds of control FormGenerator can draw. */
export const FormFieldType = {
  Text: 'text',
  Tel: 'tel',
  Email: 'email',
  TextArea: 'textarea',
  ChoiceCards: 'choiceCards',
} as const;
export type FormFieldType = ValueOf<typeof FormFieldType>;

/** Every form here is a flat record of strings (what inputs hold). */
export type FormValues = Record<string, string>;
export type FormErrors<V extends FormValues> = Partial<Record<keyof V, string>>;

type BaseField<V extends FormValues> = {
  name: keyof V & string;
  label: string;
  hint?: string;
  /**
   * Card title for a run of fields: consecutive fields with the same section
   * share one white card (Stitch checkout). Leave out for a plain list.
   */
  section?: string;
  /** Hide the field (and skip it) unless this returns true, e.g. address for delivery only. */
  visibleWhen?: (values: V) => boolean;
};

type InputField<V extends FormValues> = BaseField<V> & {
  type:
    | typeof FormFieldType.Text
    | typeof FormFieldType.Tel
    | typeof FormFieldType.Email;
  autoComplete?: HTMLInputAutoCompleteAttribute;
  placeholder?: string;
  maxLength?: number;
};

type TextAreaField<V extends FormValues> = BaseField<V> & {
  type: typeof FormFieldType.TextArea;
  autoComplete?: HTMLInputAutoCompleteAttribute;
  maxLength?: number;
};

type ChoiceCardsField<V extends FormValues> = BaseField<V> & {
  type: typeof FormFieldType.ChoiceCards;
  options: ChoiceOption[];
};

/** One entry of a form description; FormGenerator renders a list of these. */
export type FieldConfig<V extends FormValues> =
  InputField<V> | TextAreaField<V> | ChoiceCardsField<V>;

export type Validator<V extends FormValues> = (values: V) => FormErrors<V>;
