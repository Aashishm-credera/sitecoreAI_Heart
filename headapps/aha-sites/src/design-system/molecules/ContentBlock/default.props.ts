import type { ImageField, RichTextField, TextField } from '@sitecore-content-sdk/nextjs';
import type { ButtonActionProps } from '@/design-system/atoms/BaseButton/button-action.props';
import type { ContentSdkLinkField } from '@/design-system/atoms/BaseButton/Button';

export interface ContentBlockAction extends Omit<ButtonActionProps, 'children' | 'type'> {
  id: string;
  label: TextField;
  /** Navigation CTA; actions without a link remain native buttons. */
  linkField?: ContentSdkLinkField;
  /** Label shown in Page Builder while the link is empty, so the author can still edit it. */
  editingPlaceholder?: string;
}

/** Resolved presentation fields; the consuming adapter supplies sanitized rich text. */
export interface DefaultProps {
  image?: ImageField;
  heading?: TextField;
  description?: RichTextField;
  actions?: readonly ContentBlockAction[];
  imagePosition?: 'left' | 'right';
  background?: 'primary' | 'secondary' | 'tertiary';
  headingTag?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  /** Point (0-100 % on each axis) kept in frame when the image is cropped. Defaults to centre. */
  focalPoint?: { x: number; y: number };
  isEditing?: boolean;
  id?: string;
  className?: string;
}
