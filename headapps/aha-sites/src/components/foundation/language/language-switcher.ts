import type { Page } from '@sitecore-content-sdk/nextjs';
import type { LanguageSwitcherLanguage } from '@/design-system/atoms/LanguageSwitcher';
import { routing } from '@/i18n/routing';
import { findRenderingFields } from '@/components/foundation/layout/find-rendering';
import { toLanguageOptions, type LanguageAvailability } from './language-options';

/**
 * The Language Switcher's content, shared by its own rendering (the dropdown in the Utility
 * Navigation) and the Global Navigation, whose compact drawer repeats it.
 */

/** The rendering's componentName, as layout data names it. */
export const LANGUAGE_SWITCHER_COMPONENT = 'LanguageSwitcher';

/** A GraphQL `field(name: "...") { value }` selection: the raw stored value, not `jsonValue`. */
export interface GraphQLValueField {
  value?: string | null;
}

/**
 * One Language Option item: a child of the Language Switcher datasource
 * (template {4E3DAB6A-6013-4858-A9CA-BA79EE326ABA}).
 */
export interface LanguageOptionFields {
  id: string;
  name?: string;
  /** Droplist of /sitecore/system/Languages: stores the language item name, e.g. `en` or `es`. */
  languageCode?: GraphQLValueField | null;
  /** Text shown in the dropdown. When empty, the language's own name from Intl.DisplayNames. */
  label?: GraphQLValueField | null;
}

/** The Language Switcher datasource, as returned by the rendering's GraphQL query. */
export interface LanguageSwitcherFields {
  id?: string;
  /** Accessible name for the dropdown. When empty, the `language` dictionary phrase. */
  ariaLabel?: GraphQLValueField | null;
  children?: { results?: Array<LanguageOptionFields | null> | null } | null;
}

/** One version of the current page: an entry of the query's `page { languages }`. */
export interface PageLanguageVersion {
  language?: { name?: string | null } | null;
  url?: { path?: string | null } | null;
}

/** The current page (`$contextItem`), as returned by the rendering's GraphQL query. */
export interface LanguageSwitcherPage {
  /** The languages the page has a version in: in Edge, the published ones. */
  languages?: Array<PageLanguageVersion | null> | null;
}

/** The rendering's fields: the result of its Component GraphQL Query. */
export interface LanguageSwitcherRenderingFields {
  data?: {
    datasource?: LanguageSwitcherFields | null;
    page?: LanguageSwitcherPage | null;
  } | null;
}

/**
 * The page's path in each language it has a version in. Undefined when the query did not return
 * the page (e.g. a rendering item still on the older query), so every language stays offered.
 */
export const getPageLanguageAvailability = (
  page: LanguageSwitcherPage | null | undefined
): LanguageAvailability | undefined => {
  if (!Array.isArray(page?.languages)) return undefined;

  return Object.fromEntries(
    page.languages.flatMap((version) => {
      const name = version?.language?.name?.trim().toLowerCase();
      return name ? [[name, version?.url?.path || undefined]] : [];
    })
  );
};

/**
 * The datasource's Language Options as links to the current page in each language. Languages the
 * page has no version in are left out, so the switcher never links to a missing page.
 */
export const getLanguageSwitcherOptions = (
  page: Page,
  fields: LanguageSwitcherRenderingFields | null | undefined
): LanguageSwitcherLanguage[] => {
  const { context } = page.layout.sitecore;
  return toLanguageOptions(fields?.data?.datasource?.children?.results, {
    currentLanguage: context.language || routing.defaultLocale,
    defaultLanguage: routing.defaultLocale,
    supportedLanguages: routing.locales,
    itemPath: context.itemPath,
    availability: getPageLanguageAvailability(fields?.data?.page),
  }).filter((language) => !language.isDisabled);
};

/**
 * The page's Language Switcher fields, wherever it is placed (usually a Utility Navigation
 * placeholder in the Header partial design). Undefined when the page has none.
 */
export const findLanguageSwitcher = (page: Page): LanguageSwitcherRenderingFields | undefined =>
  findRenderingFields<LanguageSwitcherRenderingFields>(page, LANGUAGE_SWITCHER_COMPONENT);
