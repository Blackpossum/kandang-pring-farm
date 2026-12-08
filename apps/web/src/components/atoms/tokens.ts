/**
 * Semantic style tokens shared by several atoms. Colors, fonts, radii and
 * shadows themselves are design tokens in styles/index.css (@theme), taken
 * from the Stitch design; these maps give them names that read as intent.
 */

/** Space between children of a flex container. */
export const GAP = {
  none: 'gap-0',
  xs: 'gap-1',
  sm: 'gap-2',
  md: 'gap-3',
  lg: 'gap-4',
  xl: 'gap-6',
} as const;
export type Gap = keyof typeof GAP;

/** Text color by meaning. */
export const TEXT_TONE = {
  ink: 'text-ink',
  muted: 'text-muted',
  inverse: 'text-surface',
  inverseSoft: 'text-surface/90',
  bamboo: 'text-bamboo',
  lime: 'text-lime',
  danger: 'text-terracotta-text',
  inherit: '',
} as const;
export type TextTone = keyof typeof TEXT_TONE;
