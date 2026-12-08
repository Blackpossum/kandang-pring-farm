import { Illustration, type IllustrationName } from '../atoms/Illustration';

type ChoiceCardProps = {
  name: string;
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  title: string;
  description: string;
  illustration: IllustrationName;
};

/** A large radio option with a spot illustration (pickup vs delivery). */
export function ChoiceCard({
  name,
  value,
  checked,
  onChange,
  title,
  description,
  illustration,
}: ChoiceCardProps) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-3 rounded-card border-2 bg-surface p-3 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-bamboo ${
        checked ? 'border-bamboo' : 'border-transparent shadow-card'
      }`}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        className="sr-only"
      />
      <Illustration
        name={illustration}
        className="w-20 shrink-0 rounded-input bg-cream"
      />
      <span className="flex flex-col gap-0.5">
        <span className="font-display text-base font-bold text-ink">
          {title}
        </span>
        <span className="text-sm text-muted">{description}</span>
      </span>
    </label>
  );
}
