/** The Stitch section header: small bamboo eyebrow over a display heading. */
export function SectionHeader({
  eyebrow,
  title,
  id,
}: {
  eyebrow: string;
  title: string;
  id?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-xs font-bold tracking-wider text-bamboo uppercase">
        {eyebrow}
      </p>
      <h2
        id={id}
        className="font-display text-section-mobile font-extrabold text-ink md:text-section-desktop"
      >
        {title}
      </h2>
    </div>
  );
}
