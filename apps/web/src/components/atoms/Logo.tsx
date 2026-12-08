import logoUrl from '../../assets/logo.svg';

/** The refined vector mark (bamboo + coop + KUB hen) with the Outfit wordmark. */
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2">
      <img src={logoUrl} alt="" width={30} height={30} className="shrink-0" />
      <span className="font-wordmark text-lg font-bold tracking-tight text-ink">
        Kandang Pring
      </span>
    </span>
  );
}
