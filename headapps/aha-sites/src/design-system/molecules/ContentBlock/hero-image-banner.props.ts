import type { DefaultProps } from './default.props';

/** The shared Content Block fields, with an overlaid text column instead of adjacent media. */
export interface HeroImageBannerProps extends Omit<DefaultProps, 'background' | 'imagePosition'> {
  textAlignment?: 'left' | 'right';
  /** The colour the scrim darkens towards, from the Adaptive Color field. Defaults to Figma's. */
  tint?: string;
}
