import logoUrl from '../../assets/logo.svg';

/** The refined vector mark (bamboo + coop + KUB hen) with the Outfit wordmark. */
export function Logo({ inverted = false }: { inverted?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <img src={logoUrl} alt="" width={30} height={30} className="shrink-0" />
      <span
        className={`font-wordmark text-lg font-bold tracking-tight ${inverted ? 'text-surface' : 'text-ink'}`}
      >
        Kandang Pring
      </span>
    </span>
  );
}
