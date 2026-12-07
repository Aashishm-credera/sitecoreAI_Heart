import type { ReactNode } from 'react';
import type { ActionTarget } from '@/design-system/atoms/BaseActionLink';

/** Page Link: a referenced page, or its overrides (Title, Description, Image, Link). */
export interface PageLink {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  /** Global Nav Icon Links only: the icon picked from the Media Library. Decorative. */
  image?: ReactNode;
  link: ActionTarget;
  /** Global Nav Icon Links and Ext Links only: replaces the link's accessible name when set. */
  ariaLabel?: string;
}

/**
 * The Page Link List rendering's Headless Variants. FooterDefault and FooterLinks are separate
 * from the card-grid Default variant so existing detail-card lists keep their current behavior.
 * The American Heart Sites list is the Domain Dropdown molecule, not a variant.
 */
export type PageLinkListVariant =
  | 'FooterDefault'
  | 'FooterLinks'
  | 'GlobalFooterInlineLinks'
  | 'GlobalNavLinks'
  | 'GlobalNavIconLinks'
  | 'GlobalNavExtLinks';

/** The Page Link List datasource: its Heading and its Page Link items. */
export interface PageLinkListProps {
  variant: PageLinkListVariant;
  /** The rendering's RenderingIdentifier. */
  id?: string;
  /** The rendering's styles. */
  className?: string;
  /**
   * Heading. Global Nav Links: level 2, and on compact screens the row that opens the list's
   * level 3 view; without one, its links sit directly in the level 2 view.
   */
  heading?: ReactNode;
  pageLinks: PageLink[];
  /** Global Nav Links: where View All goes. Its text is the View All dictionary phrase. */
  viewAllLink?: ActionTarget;
}

/** What each variant takes. */
export type PageLinkListVariantProps = Omit<PageLinkListProps, 'variant'>;
