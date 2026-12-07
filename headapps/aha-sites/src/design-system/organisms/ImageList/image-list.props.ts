import type { ImageField, RichTextField, TextField } from '@sitecore-content-sdk/nextjs';
import type { ActionTarget } from '@/design-system/atoms/BaseActionLink';
import type { IconName } from '@/design-system/design/icons';

export interface ImageListItem {
  id: string;
  image?: ImageField;
  /** Existing design-system glyph for social links; image remains the media fallback. */
  icon?: IconName;
  /** Visible platform label in StateSocials; hidden in the footer variants. */
  caption?: TextField;
  link?: ActionTarget;
  /** Authored accessibility label; falls back to the media's alt text. */
  ariaLabel?: string;
}

export interface ImageListProps {
  variant?: 'Default' | 'FooterIcons' | 'StateSocials';
  heading?: TextField;
  description?: RichTextField;
  items: ImageListItem[];
  id?: string;
  className?: string;
  isEditing?: boolean;
}
