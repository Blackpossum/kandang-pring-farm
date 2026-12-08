import {
  PHONE_LOOKUP_FIELDS,
  type PhoneLookupValues,
  validatePhoneLookup,
} from '../../forms/phone-lookup-form';
import { useForm } from '../../forms/use-form';
import { Button } from '../atoms/Button';
import { Card } from '../atoms/Card';
import { Heading } from '../atoms/Heading';
import { Text } from '../atoms/Text';
import { FormGenerator } from './FormGenerator';

type PhonePromptProps = {
  onSubmit: (phone: string) => void;
  notFound: boolean;
};

/**
 * Shown when the status page has no remembered phone (another device, a new
 * tab). The API needs code plus phone, so a leaked code alone reveals nothing.
 */
export function PhonePrompt({ onSubmit, notFound }: PhonePromptProps) {
  function handleValid({ phone }: PhoneLookupValues) {
    onSubmit(phone.trim());
  }
  const form = useForm({
    initialValues: { phone: '' },
    validate: validatePhoneLookup,
    onValid: handleValid,
  });

  return (
    <Card padding="lg" gap="lg">
      <Heading level={1} size="title">
        Cek status pesanan
      </Heading>
      {notFound ? (
        <Text role="alert" size="sm" tone="danger" weight="semibold">
          Pesanan tidak ditemukan untuk kode dan nomor HP ini.
        </Text>
      ) : null}
      <FormGenerator
        fields={PHONE_LOOKUP_FIELDS}
        form={form}
        footer={<Button type="submit">Lihat status</Button>}
      />
    </Card>
  );
}
