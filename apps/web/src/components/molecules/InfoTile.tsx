import type { ReactNode } from 'react';
import { Card } from '../atoms/Card';
import { Heading } from '../atoms/Heading';
import type { IconName } from '../atoms/Icon';
import { IconDisc } from '../atoms/IconDisc';
import { Stack } from '../atoms/Stack';
import { Text } from '../atoms/Text';

type InfoTileProps = {
  /** One disc (delivery) or a row of them (payment methods). */
  icons: readonly IconName[];
  title: string;
  description: string;
  /** Optional link on the right (Cek area →). */
  action?: ReactNode;
};

/** Wide bento strip: icon discs, a title with one line under it, an optional action. */
export function InfoTile({ icons, title, description, action }: InfoTileProps) {
  return (
    <Card radius="photo" padding="strip" layout="center">
      <Stack
        direction="row"
        gap="lg"
        align="center"
        justify="between"
        size="grow"
      >
        <Stack direction="row" gap="lg" align="center">
          <Stack direction="row" gap="sm">
            {icons.map((icon) => (
              <IconDisc key={icon} name={icon} size="lg" />
            ))}
          </Stack>
          <Stack gap="none">
            <Heading level={3} size="title">
              {title}
            </Heading>
            <Text size="sm" tone="muted" weight="medium">
              {description}
            </Text>
          </Stack>
        </Stack>
        {action}
      </Stack>
    </Card>
  );
}
