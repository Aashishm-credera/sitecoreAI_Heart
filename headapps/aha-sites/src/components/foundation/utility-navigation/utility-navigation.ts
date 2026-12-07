import type { Field, LinkField, Page } from '@sitecore-content-sdk/nextjs';
import { findRenderingDatasource } from '@/components/foundation/layout/find-rendering';
import { getLinkDestination, type LinkDestination } from '@/components/foundation/link/link-field';
import type { GlobalNavigationUtilityProps } from '@/design-system/organisms/GlobalNavigation';
import type { DomainDropdownItem } from '@/design-system/molecules/DomainDropdown';
import { getFieldValue, type CompatibleField } from '@/lib/component-props';

/**
 * The Utility Navigation's content, shared by its own rendering (the wide-screen bar) and the
 * Global Navigation, whose compact drawer repeats the domain dropdown and the Secondary Link.
 */

/** The rendering's componentName, as layout data names it. */
export const UTILITY_NAVIGATION_COMPONENT = 'UtilityNavigation';

/** One Domain Dropdown Link: a child item of the Utility Navigation datasource. */
export interface DomainDropdownLinkFields {
  id: string;
  /** The link's Text is the site's title; the domain shown is the URL's host. */
  Link?: CompatibleField<LinkField> | null;
  Description?: CompatibleField<Field<string>> | null;
}

/** The Utility Navigation datasource template. */
export interface UtilityNavigationFields {
  /** The American Heart Sites dropdown trigger. Without it the dropdown is not shown. */
  DomainDropdownHeading?: CompatibleField<Field<string>> | null;
  /** The note at the top of the dropdown panel. */
  DomainDropdownDescription?: CompatibleField<Field<string>> | null;
  /** The emergency button at the end of the bar (Heart Attack & Stroke Symptoms). Required. */
  PrimaryLink?: CompatibleField<LinkField> | null;
  /** The link beside the dropdown (Learn CPR). */
  SecondaryLink?: CompatibleField<LinkField> | null;
  /** The nav landmark's name, from _Accessibility Fields. Empty falls back to "Utility". */
  AriaLabel?: CompatibleField<Field<string>> | null;
  children?: { results?: Array<DomainDropdownLinkFields | null> | null } | null;
}

const textOf = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

/** A General Link the published page can show: it has link text and a safe destination. */
export const getCompleteLink = (
  wrapped: CompatibleField<LinkField> | null | undefined
): (LinkDestination & { text: string }) | undefined => {
  const value = getFieldValue(wrapped)?.value;
  const text = textOf(value?.text);
  const destination = getLinkDestination(value);
  return text && destination ? { ...destination, text } : undefined;
};

/**
 * The published domain dropdown and Secondary Link. The dropdown needs a heading, since it is the
 * trigger, and at least one complete Domain Dropdown Link.
 */
export const getUtilityNavigationLinks = (
  datasource: UtilityNavigationFields
): Pick<GlobalNavigationUtilityProps, 'siteLinks' | 'secondaryLink'> => {
  const items = (datasource.children?.results ?? []).flatMap((child): DomainDropdownItem[] => {
    const link = getCompleteLink(child?.Link);
    if (!child?.id || !link) return [];

    const { text, ...destination } = link;
    return [
      {
        id: child.id,
        title: text,
        description: textOf(getFieldValue(child.Description)?.value) || undefined,
        link: destination,
      },
    ];
  });
  const label = textOf(getFieldValue(datasource.DomainDropdownHeading)?.value);

  return {
    siteLinks:
      label && items.length > 0
        ? {
            label,
            disclaimer:
              textOf(getFieldValue(datasource.DomainDropdownDescription)?.value) || undefined,
            items,
          }
        : undefined,
    secondaryLink: getCompleteLink(datasource.SecondaryLink),
  };
};

/**
 * The page's Utility Navigation datasource, from the layout data, which holds every rendering on
 * the page with its resolved fields, partial designs included. Undefined when the page has none.
 */
export const findUtilityNavigation = (page: Page): UtilityNavigationFields | undefined =>
  findRenderingDatasource<UtilityNavigationFields>(page, UTILITY_NAVIGATION_COMPONENT);
