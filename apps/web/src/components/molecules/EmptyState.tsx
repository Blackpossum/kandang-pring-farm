import type { ReactNode } from 'react';
import { Container } from '../atoms/Container';
import { Illustration, type IllustrationName } from '../atoms/Illustration';
import { Stack } from '../atoms/Stack';
import { Text } from '../atoms/Text';

type EmptyStateProps = {
  illustration: IllustrationName;
  message: string;
  /** status for loading, alert for errors, none for a plain empty list. */
  role?: 'status' | 'alert';
  pulsing?: boolean;
  title?: ReactNode;
  action?: ReactNode;
};

/** Centered illustration, message and optional action: empty, loading and error states. */
export function EmptyState({
  illustration,
  message,
  role,
  pulsing = false,
  title,
  action,
}: EmptyStateProps) {
  return (
    <Container width="reading" spacing="page">
      <Stack role={role} gap="md" align="center">
        <Illustration name={illustration} size="md" pulsing={pulsing} />
        {title}
        <Text weight="semibold" align="center">
          {message}
        </Text>
        {action}
      </Stack>
    </Container>
  );
}
