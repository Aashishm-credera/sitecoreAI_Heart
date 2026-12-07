import { JSX } from 'react';
import type { LinkField } from '@sitecore-content-sdk/nextjs';
import { useTranslations } from 'next-intl';
import { getLinkDestination } from '@/components/foundation/link/link-field';
import { GlobalNavigationOnly } from '@/design-system/organisms/GlobalNavigation';
import {
  NavLinkList,
  type NavLink,
  type NavLinkField,
  type NavLinkListVariant,
} from '@/design-system/organisms/NavLinkList';
import { getDatasource, getFieldValue, type CompatibleField } from '@/lib/component-props';
import type { NavLinkListProps } from './nav-link-list.props';

const textOf = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

const MISSING_DATASOURCE_HINT = (
  <span className="is-empty-hint">Missing Nav Link List Datasource</span>
);

const NO_LINKS_HINT = (
  <span className="is-empty-hint">Add Nav Link items under this Nav Link List</span>
);

/**
 * What a published link needs. A list link needs both. A heading without a destination shows as
 * text; View All without text takes the View All dictionary phrase.
 */
const LIST_LINK = { needsText: true, needsLink: true };
const HEADING = { needsText: true, needsLink: false };
const VIEW_ALL = { needsText: false, needsLink: true };
const COOKIE_SETTINGS = { needsText: true, needsLink: false };

/**
 * The Style class authors give a Nav Link to make it the Cookie Settings button in Global Footer
 * Inline Links. It is OneTrust's own class, so the authored item reads like heart.org's markup;
 * the button opens the preference center through the SDK instead of carrying the class.
 */
const ONETRUST_SETTINGS_CLASS = 'ot-sdk-show-settings';

const hasStyleClass = (field: LinkField | undefined, className: string): boolean =>
  textOf(field?.value?.class).split(/\s+/).includes(className);

/**
 * A General Link as a Nav Link. Page Builder keeps every link, with its field, so it stays
 * editable; the published page drops links missing what `rules` asks for.
 */
const toNavLink = (
  id: string,
  wrapped: CompatibleField<LinkField> | null | undefined,
  isEditing: boolean,
  rules: { needsText: boolean; needsLink: boolean }
): NavLink | undefined => {
  const field = getFieldValue(wrapped);
  const text = textOf(field?.value?.text);
  const link = getLinkDestination(field?.value);

  if (isEditing) {
    return { id, text, link, field: (field ?? { value: { href: '' } }) as NavLinkField };
  }

  if ((rules.needsText && !text) || (rules.needsLink && !link)) return undefined;
  return { id, text, link };
};

// Dictionary phrase (Dictionary/Navigation) before the heading in the footer's compact link.
const EXPLORE_ALL_KEY = 'exploreAll';
const EXPLORE_ALL_FALLBACK = 'Explore All';

const renderNavLinkList = (
  variant: NavLinkListVariant,
  { fields, params, page }: NavLinkListProps,
  exploreAllLabel?: string
): JSX.Element | null => {
  const isEditing = page.mode.isEditing;
  const datasource = getDatasource(fields);

  if (!datasource || Object.keys(datasource).length === 0) {
    return isEditing ? MISSING_DATASOURCE_HINT : null;
  }

  const links = (datasource.children?.results ?? []).flatMap((child) => {
    if (!child?.id) return [];

    // Only the inline links have a Cookie Settings button; it needs text but no destination.
    const opensCookieSettings =
      variant === 'GlobalFooterInlineLinks' &&
      hasStyleClass(getFieldValue(child.SecondaryLink), ONETRUST_SETTINGS_CLASS);
    const navLink = toNavLink(
      child.id,
      child.SecondaryLink,
      isEditing,
      opensCookieSettings ? COOKIE_SETTINGS : LIST_LINK
    );
    if (!navLink) return [];

    return [
      {
        ...navLink,
        opensCookieSettings: opensCookieSettings || undefined,
      },
    ];
  });

  // A heading over nothing has nothing to open.
  if (links.length === 0) return isEditing ? NO_LINKS_HINT : null;

  return (
    <NavLinkList
      variant={variant}
      id={params.RenderingIdentifier || undefined}
      // Kept on the root so Page Builder can swap the Primary Links style live.
      className={params.styles?.trim() || undefined}
      heading={toNavLink('primary', datasource.PrimaryLink, isEditing, HEADING)}
      links={links}
      viewAllLink={
        variant === 'GlobalNavLinks'
          ? toNavLink('view-all', datasource.ViewAllLink, isEditing, VIEW_ALL)
          : undefined
      }
      exploreAllLabel={exploreAllLabel}
      isEditing={isEditing}
    />
  );
};

/**
 * Nav Link List, Default variant: a footer list. With a Primary Link it is a group that becomes
 * an accordion item on compact screens; without one its links render flat.
 */
export const Default = (props: NavLinkListProps): JSX.Element | null => {
  // The dictionary is namespaced by site in src/i18n/request.ts.
  const t = useTranslations(props.page.siteName);
  const exploreAllLabel = t.has(EXPLORE_ALL_KEY) ? t(EXPLORE_ALL_KEY) : EXPLORE_ALL_FALLBACK;
  return renderNavLinkList('Default', props, exploreAllLabel);
};

/**
 * Nav Link List, Global Nav Links variant: a list in a Global Nav Mega Menu column, a level 3
 * view on compact screens. It needs the nav's state, so anywhere else it shows a hint in Page
 * Builder and nothing on the published page.
 */
export const GlobalNavLinks = (props: NavLinkListProps): JSX.Element => (
  <GlobalNavigationOnly
    fallback={
      props.page.mode.isEditing ? (
        <span className="is-empty-hint">
          Global Nav Links only shows in a Global Nav Mega Menu column. Choose another variant here.
        </span>
      ) : null
    }
  >
    {renderNavLinkList('GlobalNavLinks', props)}
  </GlobalNavigationOnly>
);

/**
 * Nav Link List, Global Footer Inline Links variant: the footer's wrapping row of legal and policy
 * links. A Nav Link whose Style class is `ot-sdk-show-settings` becomes the Cookie Settings
 * button.
 */
export const GlobalFooterInlineLinks = (props: NavLinkListProps): JSX.Element | null =>
  renderNavLinkList('GlobalFooterInlineLinks', props);
