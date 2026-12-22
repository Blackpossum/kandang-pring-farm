import logoUrl from '../../assets/logo.svg';

/**
 * The refined vector mark (bamboo + coop + KUB hen) with the Outfit wordmark.
 * From lg up it grows to 36px and adds the "Ayam KUB · Boyolali" line under
 * the name, as in the Stitch desktop bar.
 */
export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 lg:gap-2.5">
      <img
        src={logoUrl}
        alt=""
        width={36}
        height={36}
        className="size-[30px] shrink-0 lg:size-9"
      />
      <span className="flex flex-col leading-none">
        <span className="font-wordmark text-lg font-bold tracking-tight text-ink lg:text-xl">
          Kandang Pring
        </span>
        <span className="mt-0.5 hidden text-sm font-medium text-ink/60 lg:block">
          Ayam KUB · Boyolali
        </span>
      </span>
    </span>
  );
}
