import type { IconName } from '@/design-system/design/icons';
import type { Field } from '@sitecore-content-sdk/nextjs';
import type { AnchorHTMLAttributes, ReactElement } from 'react';

export type EmergencyBannerAction =
  | {
      kind: 'link';
      /** Required in link mode; null represents an unconfigured CMS field. */
      href: string | null;
      /** Optional adapter-supplied link; the banner supplies its styles and content. */
      linkElement?: ReactElement<
        AnchorHTMLAttributes<HTMLAnchorElement> & {
          'data-icon-name'?: string;
          'data-icon-color-mode'?: string;
        }
      >;
      ariaHasPopup?: false;
      onOpenDialog?: never;
    }
  | {
      kind: 'dialog';
      onOpenDialog: () => void;
      /** Map the shared Accessibility Fields selection to dialog for a modal trigger. */
      ariaHasPopup?: 'dialog';
      href?: never;
    }
  | { kind: 'text' };

export interface EmergencyBannerProps {
  /** Site-level heart.org setting. Only true enables the banner. */
  enabled: boolean;
  /** Required plain text. Null/blank content renders nothing. */
  message: string | null;
  /** Preserve inline editing metadata when the message comes from Sitecore. */
  messageField?: Field<string>;
  action: EmergencyBannerAction;
  /** Required registered SVG, resolved from the approved CMS media folder. Null renders nothing. */
  icon: IconName | null;
  /** Defaults to true. Dismissal lasts for the current tab's session. */
  dismissible?: boolean;
  /** Keep the banner visible and disable dismissal in Page Builder. */
  isPageEditing?: boolean;
  /** Global dictionary value, not banner-authored copy. Null/blank falls back to Dismiss. */
  dismissText?: string | null;
  /** Optional localized longer name; must include the dictionary's dismissText. */
  dismissAccessibleLabel?: string;
  /** Localized landmark name. Distinguish instances when previewing multiple examples. */
  regionLabel?: string;
  id?: string;
  /** Layout hooks only. Preserve contrast, wrapping, focus, and non-sticky placement. */
  className?: string;
}
