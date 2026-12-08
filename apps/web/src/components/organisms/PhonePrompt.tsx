import { type FormEvent, useState } from 'react';
import { Button } from '../atoms/Button';
import { Input } from '../atoms/Input';
import { FormField } from '../molecules/FormField';

/**
 * Shown when the status page has no remembered phone (another device, a new
 * tab). The API needs code plus phone, so a leaked code alone reveals nothing.
 */
export function PhonePrompt({
  onSubmit,
  error,
}: {
  onSubmit: (phone: string) => void;
  error?: string;
}) {
  const [phone, setPhone] = useState('');
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (phone.trim()) onSubmit(phone.trim());
  };
  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-card bg-surface p-6 shadow-card"
    >
      <h1 className="font-display text-xl font-bold text-ink">
        Cek status pesanan
      </h1>
      <FormField
        label="Nomor HP yang dipakai saat pesan"
        htmlFor="lookup-phone"
        error={error}
      >
        <Input
          id="lookup-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="081234567890"
          maxLength={20}
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          {...(error
            ? { 'aria-invalid': true, 'aria-describedby': 'lookup-phone-error' }
            : {})}
        />
      </FormField>
      <Button type="submit">Lihat status</Button>
    </form>
  );
}
