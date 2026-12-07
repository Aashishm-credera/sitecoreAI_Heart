import type { FieldMetadata, LinkField } from '@sitecore-content-sdk/nextjs';
import type { ActionTarget } from '@/design-system/atoms/BaseActionLink';

/** A General Link with the metadata Page Builder needs to edit it inline. */
export type NavLinkField = LinkField & FieldMetadata;

/** One General Link of a Nav Link List: its Primary Link, a Nav Link's Secondary Link or View All. */
export interface NavLink {
  id: string;
  /** The link's text. */
  text: string;
  /** Where it goes. A heading may have none; list links always do on the published page. */
  link?: ActionTarget;
  /** Page Builder only: the authored field, so the link renders inline-editable. */
  field?: NavLinkField;
  /** Global Footer Inline Links only: a button that opens OneTrust's cookie preferences. */
  opensCookieSettings?: boolean;
}

/** The Nav Link List rendering's Headless Variants. */
export type NavLinkListVariant = 'Default' | 'GlobalNavLinks' | 'GlobalFooterInlineLinks';

/** The Primary Links style (`nav-link-list-primary`): the list's links in the primary size. */
export const NAV_LINK_LIST_PRIMARY_CLASS = 'nav-link-list-primary';

export interface NavLinkListProps {
  variant: NavLinkListVariant;
  /** The rendering's RenderingIdentifier. */
  id?: string;
  /** The rendering's styles, e.g. the Primary Links style. Stays on the root for Page Builder. */
  className?: string;
  /**
   * The Primary Link. With one, the list is a group: an accordion item in the footer on compact
   * screens, a level 3 view in a Global Nav Mega Menu. Without one, the links render flat.
   * In the footer a destination links the wide heading and the compact "Explore All" link.
   */
  heading?: NavLink;
  links: NavLink[];
  /** Global Nav Links only: the View All link under the list. */
  viewAllLink?: NavLink;
  /**
   * Default only: the phrase before the heading in the compact "Explore All {heading}" link to the
   * Primary Link's page. Without it that link is left out.
   */
  exploreAllLabel?: string;
  /** Page Builder: links render as editable fields and groups stay expanded. */
  isEditing?: boolean;
}

/** What each variant takes. */
export type NavLinkListVariantProps = Omit<NavLinkListProps, 'variant'>;
