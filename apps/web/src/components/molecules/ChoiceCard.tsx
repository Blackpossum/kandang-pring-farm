import { ChoiceTile } from '../atoms/ChoiceTile';
import { Illustration, type IllustrationName } from '../atoms/Illustration';
import { Stack } from '../atoms/Stack';
import { Text } from '../atoms/Text';

export type ChoiceOption = {
  value: string;
  title: string;
  description: string;
  illustration: IllustrationName;
};

type ChoiceCardProps = {
  name: string;
  option: ChoiceOption;
  checked: boolean;
  onSelect: (value: string) => void;
};

/** A large radio option with a spot illustration (pickup vs delivery). */
export function ChoiceCard({
  name,
  option,
  checked,
  onSelect,
}: ChoiceCardProps) {
  return (
    <ChoiceTile
      name={name}
      value={option.value}
      checked={checked}
      onSelect={onSelect}
    >
      <Illustration name={option.illustration} size="thumb" framed />
      <Stack gap="none">
        <Text as="span" weight="bold">
          {option.title}
        </Text>
        <Text as="span" size="sm" tone="muted">
          {option.description}
        </Text>
      </Stack>
    </ChoiceTile>
  );
}
