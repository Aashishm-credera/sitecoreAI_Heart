import type { DefaultProps } from './default.props';

/** Compact image banner with one CTA and bottom-aligned content on mobile. */
export interface ImageBannerProps extends Omit<
  DefaultProps,
  'background' | 'imagePosition' | 'actions'
> {
  action?: NonNullable<DefaultProps['actions']>[number];
  textAlignment?: 'left' | 'right';
  /** Adaptive Color from the CMS; defaults to the unbound Figma scrim colour. */
  tint?: string;
}
