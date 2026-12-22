import { WebRoute } from '@kandang-pring/shared';

/**
 * In-page anchors of the home page sections, shared by the links that jump
 * to them (header, hero) and the sections that carry the ids.
 */
export const HomeSection = {
  Products: 'produk',
  HowToOrder: 'cara-pesan',
  Breeders: 'peternak',
  Location: 'lokasi',
} as const;
export type HomeSection = (typeof HomeSection)[keyof typeof HomeSection];

/**
 * "/#produk": a plain href, not a router link. On the home page the browser
 * just jumps to the section; from any other page home loads first and then
 * HomePage does the jump.
 */
export function sectionHref(section: HomeSection): string {
  return `${WebRoute.Home}#${section}`;
}
