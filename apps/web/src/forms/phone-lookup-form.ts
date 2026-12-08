import {
  FieldLimit,
  PhoneFormat,
  ValidationMessage,
  isMobilePhone,
} from '@kandang-pring/shared';
import { type FieldConfig, type FormErrors, FormFieldType } from './form-types';

export type PhoneLookupValues = { phone: string };

export const PHONE_LOOKUP_FIELDS: FieldConfig<PhoneLookupValues>[] = [
  {
    type: FormFieldType.Tel,
    name: 'phone',
    label: 'Nomor HP yang dipakai saat pesan',
    autoComplete: 'tel',
    placeholder: PhoneFormat.Example,
    maxLength: FieldLimit.PhoneMax,
  },
];

export function validatePhoneLookup({
  phone,
}: PhoneLookupValues): FormErrors<PhoneLookupValues> {
  return isMobilePhone(phone) ? {} : { phone: ValidationMessage.InvalidPhone };
}
