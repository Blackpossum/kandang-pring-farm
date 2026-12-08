import {
  PRODUCT_CATEGORIES,
  type ProductCategory,
} from '@kandang-pring/shared';
import { Chip } from '../atoms/Chip';
import { Stack } from '../atoms/Stack';

export const ALL_CATEGORIES = 'ALL';
export type CategoryFilterValue = ProductCategory | typeof ALL_CATEGORIES;

type CategoryFilterProps = {
  value: CategoryFilterValue;
  onChange: (value: CategoryFilterValue) => void;
};

/** "Semua" plus one chip per category, scrolling sideways on phones. */
export function CategoryFilter({ value, onChange }: CategoryFilterProps) {
  return (
    <Stack
      direction="row"
      gap="sm"
      scroll="x"
      role="group"
      aria-label="Saring kategori"
    >
      <Chip
        value={ALL_CATEGORIES}
        selected={value === ALL_CATEGORIES}
        onSelect={onChange}
      >
        Semua
      </Chip>
      {PRODUCT_CATEGORIES.map(({ id, label }) => (
        <Chip<CategoryFilterValue>
          key={id}
          value={id}
          selected={value === id}
          onSelect={onChange}
        >
          {label}
        </Chip>
      ))}
    </Stack>
  );
}
