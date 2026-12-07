import type { BaseImageProps } from '@/design-system/atoms/BaseImage';
import type { ActionTarget } from '@/design-system/atoms/BaseActionLink';

export interface FooterImageProps extends BaseImageProps {
  link?: ActionTarget;
  /** Authored accessible name for a configured image action. */
  linkLabel?: string;
}
