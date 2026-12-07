import type { ComponentProps, ReactNode } from 'react';
import type { ActionTarget } from '@/design-system/atoms/BaseActionLink';
import type { DomainDropdownProps } from '@/design-system/molecules/DomainDropdown';

/*
 * Names follow the content model: the Global Navigation, Global Nav Mega Menu, Page Link List
 * and Page Link datasource templates, and the Utility Navigation items the compact drawer
 * repeats. Labels are the slots the rendering fills with editable Sitecore fields.
 */

/** A General Link field: its text and where it goes. */
export type GlobalNavigationLink = ActionTarget & { text: ReactNode };

/** Fixed Accessibility Fields and dictionary phrases. Defaults are English. */
export interface GlobalNavigationLabels {
  /** Accessibility Fields: the burger menu (18) while the drawer is closed. */
  openMenu: string;
  /** Accessibility Fields: the close icon (14). */
  closeMenu: string;
  /** Dictionary: the text under the burger. */
  menuText: string;
  /** Dictionary: Close. */
  closeText: string;
  /** Dictionary: Back. */
  back: string;
  /** Accessibility Fields: Back (15). Keep the word Back in it so voice users can say it. */
  backLabel: string;
  /** Dictionary: View All. */
  viewAll: string;
  /** Dictionary: the heading of the language drawer (23). */
  language: string;
  /** Dictionary: read after a link that opens a new tab, by screen readers only. */
  newTab: string;
}

export interface GlobalNavigationProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** Accessibility Fields: names the landmark apart from the Utility Navigation. */
  label: string;
  /** The Logo field, linking to the home page. `label` comes from Accessibility Fields. */
  logo: { href: string; label: string; image?: ReactNode };
  labels?: Partial<GlobalNavigationLabels>;
  /** The nav-top-right placeholder: Donate (#243551) and Search (#242383). */
  topRight?: ReactNode;
  /** Utility Navigation items, shown in the compact drawer only. */
  utility?: ReactNode;
  /** The Global Nav Mega Menu items. */
  children: ReactNode;
  /** Page Builder: no floating, overlay or focus containment, so every menu stays editable. */
  isEditing?: boolean;
  /** The current page's path, from the route. A link to it is marked as the current page. */
  currentPath?: string;
}

/** Global Nav Mega Menu: a UI component whose fields come from child datasource items. */
export interface GlobalNavigationMegaMenuProps {
  id: string;
  /** Menu Link Title: the level 1 link. */
  menuLinkTitle: ReactNode;
  /** Menu CTA: the drawer link under the columns, and the title link of the compact L2 view. */
  menuCta?: GlobalNavigationLink;
  /** Right-aligned: the secondary level 1 link, smaller and at the end of the bar. */
  isRightAligned?: boolean;
  /**
   * The rendering's styles. The Mega Menu Alignment style's Right option
   * (`MEGA_MENU_RIGHT_ALIGNED_CLASS`) right-aligns the menu as `isRightAligned` does, and Page
   * Builder can swap it without a re-render.
   */
  className?: string;
  /** The nav-col1 to nav-col4 placeholders, each in a GlobalNavigationColumn. */
  children: ReactNode;
}

export interface GlobalNavigationLanguage {
  id: string;
  /** In its own language ("Español"): the link carries `lang`, so it is read that way. */
  label: string;
  href: string;
  /** BCP 47 tag of the destination, for `hreflang` and `lang`. */
  lang: string;
  isCurrent?: boolean;
}

/** What the compact drawer repeats from the Utility Navigation (#242380). */
export interface GlobalNavigationUtilityProps {
  /** The Domain Dropdown's content: American Heart Sites (11) and its drawer. */
  siteLinks?: Pick<DomainDropdownProps, 'label' | 'disclaimer' | 'items'>;
  /** Utility Navigation's Secondary Link: Learn CPR (12). */
  secondaryLink?: GlobalNavigationLink;
  /** Language Switcher: the language selector (13) and its drawer. */
  languages?: GlobalNavigationLanguage[];
}
