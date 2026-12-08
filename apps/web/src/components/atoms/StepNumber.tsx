/** The bamboo disc with a step number (Cara pesan): 44px on phones, 56px from md up. */
export function StepNumber({ n }: { n: number }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-11 shrink-0 items-center justify-center rounded-pill bg-bamboo font-display text-xl font-extrabold text-surface md:size-14 md:text-2xl"
    >
      {n}
    </span>
  );
}
