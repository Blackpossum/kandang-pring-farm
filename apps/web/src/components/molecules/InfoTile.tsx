import { Card } from '../atoms/Card';
import { Heading } from '../atoms/Heading';
import { Illustration, type IllustrationName } from '../atoms/Illustration';
import { Stack } from '../atoms/Stack';
import { Text } from '../atoms/Text';

type InfoTileProps = {
  illustration: IllustrationName;
  title: string;
  description: string;
};

/** Small bento tile: framed illustration with a title and one line under it. */
export function InfoTile({ illustration, title, description }: InfoTileProps) {
  return (
    <Card radius="photo">
      <Stack direction="row" gap="lg" align="center">
        <Illustration name={illustration} size="thumb" framed />
        <Stack gap="none">
          <Heading level={3} size="title">
            {title}
          </Heading>
          <Text size="sm" tone="muted" weight="medium">
            {description}
          </Text>
        </Stack>
      </Stack>
    </Card>
  );
}
