import type { ReactNode } from 'react';
import type {
  GlobalNavigationLink,
  GlobalNavigationUtilityProps,
} from '@/design-system/organisms/GlobalNavigation';
import type { NavLinkField } from '@/design-system/organisms/NavLinkList';

export type UtilityNavigationLink = GlobalNavigationLink & {
  isCurrent?: boolean;
  /** Page Builder only: the authored General Link, so the link renders inline-editable. */
  field?: NavLinkField;
};

/** Presentational props; the Sitecore rendering supplies authored fields and link targets. */
export interface UtilityNavigationProps extends GlobalNavigationUtilityProps {
  id?: string;
  className?: string;
  /** Authored aria-label, distinct from the Global Header Navigation landmark. */
  label: string;
  secondaryLink?: UtilityNavigationLink;
  /** Plain authored button label, matching the shared Button component's link contract. */
  emergencyLink: UtilityNavigationLink & { text: string };
  /** Noninteractive donation notification, rendered without a tab stop or live announcement. */
  socialProof?: ReactNode;
  /** The utility-nav1 placeholder, in the middle of the bar. Wide screens only. */
  center?: ReactNode;
  /** The utility-nav2 placeholder, before the language switcher. Wide screens only. */
  end?: ReactNode;
  /** Language dropdown heading, supplied by the dictionary or authored content. */
  languageLabel: string;
  /** Page Builder suppresses the page overlay. */
  isEditing?: boolean;
}
