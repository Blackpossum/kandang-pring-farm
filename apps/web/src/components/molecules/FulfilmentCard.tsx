import { Card } from '../atoms/Card';
import { Heading } from '../atoms/Heading';
import { Illustration, type IllustrationName } from '../atoms/Illustration';
import { Pill } from '../atoms/Pill';
import { Stack } from '../atoms/Stack';
import { Text } from '../atoms/Text';

type FulfilmentCardProps = {
  illustration: IllustrationName;
  tag: string;
  title: string;
  description: string;
  /** Short line for the narrow 2-column phone layout. */
  summary: string;
};

/** How an order reaches the buyer (ambil di kandang, diantar motor). */
export function FulfilmentCard({
  illustration,
  tag,
  title,
  description,
  summary,
}: FulfilmentCardProps) {
  return (
    <Card padding="lg">
      <Stack direction="responsive" gap="xl" align="responsiveCenter">
        <Illustration name={illustration} size="sm" framed />
        <Stack gap="sm" align="start">
          <Pill>{tag}</Pill>
          <Heading level={3} size="title">
            {title}
          </Heading>
          <Text size="sm" tone="muted" wideOnly>
            {description}
          </Text>
          <Text size="sm" tone="muted" phoneOnly>
            {summary}
          </Text>
        </Stack>
      </Stack>
    </Card>
  );
}
