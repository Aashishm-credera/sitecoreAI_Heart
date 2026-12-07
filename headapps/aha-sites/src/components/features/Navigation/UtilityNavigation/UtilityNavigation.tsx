import { JSX } from 'react';
import { AppPlaceholder, Text, type LinkField } from '@sitecore-content-sdk/nextjs';
import { useTranslations } from 'next-intl';
import { getLinkDestination } from '@/components/foundation/link/link-field';
import { isHiddenInPageEditing } from '@/components/foundation/partial-design/partial-design';
import { hasPlaceholderContent } from '@/components/foundation/placeholder/placeholder-content';
import {
  getCompleteLink,
  getUtilityNavigationLinks,
} from '@/components/foundation/utility-navigation/utility-navigation';
import type { DomainDropdownItem } from '@/design-system/molecules/DomainDropdown';
// The file, not the NavLinkList index, which does not export it.
import { NavLinkAnchor } from '@/design-system/organisms/NavLinkList/NavLinkAnchor';
import {
  UtilityNavigation,
  type UtilityNavigationLink,
} from '@/design-system/organisms/UtilityNavigation';
import { getDatasource, getFieldValue, type CompatibleField } from '@/lib/component-props';
import type {
  DomainDropdownLinkFields,
  UtilityNavigationFields,
  UtilityNavigationProps,
} from './utility-navigation.props';

// Names the landmark apart from the Global Navigation's "Main" when AriaLabel is empty.
const NAV_LABEL = 'Utility';
// Dictionary phrase (Dictionary/Navigation) for the language dropdown heading.
const LANGUAGE_KEY = 'language';
const LANGUAGE_FALLBACK = 'Language';
// Page Builder keeps an incomplete link so the bar still shows where it goes.
const EDITING_HREF = '#';
// Placeholder Settings keys utility-nav1-{*} and utility-nav2-{*}. No dash before the digit: SXA
// would strip a "-1-{id}" suffix and the key would never match.
const CENTER_PLACEHOLDER = 'utility-nav1';
const END_PLACEHOLDER = 'utility-nav2';

const textOf = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

const MISSING_DATASOURCE_HINT = (
  <span className="is-empty-hint">Missing Utility Navigation Datasource</span>
);

const MISSING_PRIMARY_LINK_HINT = (
  <span className="is-empty-hint">
    Add a Primary Link with text: the Utility Navigation is hidden without one
  </span>
);

/*
 * Page Builder only. Every link and text field is kept, even an empty one, with its field so
 * authors edit it inline. The published bar uses getUtilityNavigationLinks, as the Global
 * Navigation's drawer does.
 */

const toEditableLink = (
  wrapped: CompatibleField<LinkField> | null | undefined
): UtilityNavigationLink & { text: string } => {
  const field = getFieldValue(wrapped);
  return {
    href: getLinkDestination(field?.value)?.href ?? EDITING_HREF,
    text: textOf(field?.value?.text),
    field: field ?? { value: { href: '' } },
  };
};

const toEditableDomainLinks = (
  results: Array<DomainDropdownLinkFields | null> | null | undefined
): DomainDropdownItem[] =>
  (results ?? []).flatMap((child) => {
    if (!child?.id) return [];

    const link = getFieldValue(child.Link) ?? { value: { href: '' } };
    return [
      {
        id: child.id,
        // The site's title is its General Link, edited inline; Domain Dropdown draws the site
        // as a plain row around it in Page Builder.
        title: (
          <NavLinkAnchor
            navLink={{ id: child.id, text: textOf(link.value?.text), field: link }}
            isEditing
          />
        ),
        description: <Text field={getFieldValue(child.Description) ?? { value: '' }} />,
        link: getLinkDestination(link.value) ?? { href: EDITING_HREF },
      },
    ];
  });

const toEditableSiteLinks = (datasource: UtilityNavigationFields) => ({
  label: <Text field={getFieldValue(datasource.DomainDropdownHeading) ?? { value: '' }} />,
  disclaimer: <Text field={getFieldValue(datasource.DomainDropdownDescription) ?? { value: '' }} />,
  items: toEditableDomainLinks(datasource.children?.results),
});

/**
 * Utility Navigation: the red bar above the Global Navigation, with the American Heart Sites
 * dropdown, the Secondary Link, the Primary Link and two placeholders for the integrated
 * components. The language switcher is separate work and not passed yet.
 */
export const Default = ({
  fields,
  params,
  page,
  rendering,
  componentMap,
}: UtilityNavigationProps): JSX.Element | null => {
  // The dictionary is namespaced by site in src/i18n/request.ts.
  const t = useTranslations(page.siteName);

  // It comes from the Site Header partial design; authors edit it there, not on the page.
  if (isHiddenInPageEditing(page)) {
    return null;
  }

  const isEditing = page.mode.isEditing;
  const datasource = getDatasource(fields);

  if (!datasource || Object.keys(datasource).length === 0) {
    return isEditing ? MISSING_DATASOURCE_HINT : null;
  }

  const primaryLink = isEditing
    ? toEditableLink(datasource.PrimaryLink)
    : getCompleteLink(datasource.PrimaryLink);

  // The organism always draws the emergency button, so the published bar needs its link.
  if (!primaryLink) return null;

  const { siteLinks, secondaryLink } = isEditing
    ? {
        siteLinks: toEditableSiteLinks(datasource),
        secondaryLink: toEditableLink(datasource.SecondaryLink),
      }
    : getUtilityNavigationLinks(datasource);

  // Dynamic so each placeholder key is unique to this rendering. Empty placeholders add no
  // markup to the published page.
  const placeholder = (prefix: string) =>
    (isEditing || hasPlaceholderContent(rendering, prefix)) && (
      <AppPlaceholder
        page={page}
        componentMap={componentMap}
        name={`${prefix}-${params.DynamicPlaceholderId}`}
        rendering={rendering}
      />
    );

  return (
    <>
      {isEditing && !primaryLink.text && MISSING_PRIMARY_LINK_HINT}
      <UtilityNavigation
        id={params.RenderingIdentifier || undefined}
        className={params.styles?.trim() || undefined}
        label={textOf(getFieldValue(datasource.AriaLabel)?.value) || NAV_LABEL}
        siteLinks={siteLinks}
        secondaryLink={secondaryLink}
        emergencyLink={primaryLink}
        center={placeholder(CENTER_PLACEHOLDER)}
        end={placeholder(END_PLACEHOLDER)}
        languageLabel={t.has(LANGUAGE_KEY) ? t(LANGUAGE_KEY) : LANGUAGE_FALLBACK}
        isEditing={isEditing}
      />
    </>
  );
};
