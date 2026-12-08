import { Photo } from './Photo';

/**
 * A photo on the right half of a bamboo card, fading into the green
 * (Stitch mobile hero). Decorative, phones and tablets only: from lg up the
 * same photo has its own bento tile. It sits behind the card's content, so
 * the card must be its own stacking context (Card is, via `isolate`).
 */
export function PhotoBackdrop({ src }: { src: string }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-1/2 lg:hidden"
    >
      <Photo src={src} alt="" priority />
      <div className="absolute inset-0 bg-gradient-to-r from-bamboo via-bamboo/75 to-bamboo/20" />
    </div>
  );
}
