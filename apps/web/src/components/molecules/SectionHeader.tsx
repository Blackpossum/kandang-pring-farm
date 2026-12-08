import { Eyebrow } from '../atoms/Eyebrow';
import { Heading } from '../atoms/Heading';
import { Stack } from '../atoms/Stack';

type SectionHeaderProps = {
  eyebrow: string;
  title: string;
  id?: string;
  level?: 1 | 2;
};

/** The Stitch section header: small bamboo eyebrow over a display heading. */
export function SectionHeader({
  eyebrow,
  title,
  id,
  level = 2,
}: SectionHeaderProps) {
  return (
    <Stack gap="xs">
      <Eyebrow>{eyebrow}</Eyebrow>
      <Heading level={level} size="section" id={id}>
        {title}
      </Heading>
    </Stack>
  );
}
