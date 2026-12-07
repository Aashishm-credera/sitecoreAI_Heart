import type { LanguageSwitcherLanguage } from '@/design-system/atoms/LanguageSwitcher';
import { buildLocalizedPagePath } from '@/lib/metadata/site-url';
import type { PageLanguagePaths } from '@/lib/metadata/metadata.types';

/**
 * Site-relative path of the current page per language. A language is present only when the page
 * has a version in it — the `languagePaths` that `getPageMetadataReferences` returns.
 */
export type LanguageAvailability = PageLanguagePaths;

/** The authored shape of a Language Option, independent of how GraphQL wraps it. */
export interface LanguageOptionSource {
  id: string;
  languageCode?: { value?: string | null } | null;
  label?: { value?: string | null } | null;
}

export interface ToLanguageOptionsParams {
  /** The language the page is rendered in. */
  currentLanguage: string;
  /** The site default: never disabled, and its links carry no locale prefix. */
  defaultLanguage: string;
  /** Languages the site routes; options for any other language are dropped. */
  supportedLanguages: readonly string[];
  /** Site-relative path of the current page, used when `availability` has no path for a language. */
  itemPath?: string;
  /**
   * Omit when unknown (Page Builder, preview, a failed lookup): every language stays enabled.
   * An empty object means the page has no version in any other language.
   */
  availability?: LanguageAvailability;
}

const normalize = (code: string): string => code.trim().toLowerCase();

/**
 * The language's name in its own language, e.g. `es` → `Español`, so readers recognise it
 * whatever language the page is in. Falls back to the code when the runtime cannot name it.
 */
export const getLanguageDisplayName = (code: string): string => {
  try {
    const name = new Intl.DisplayNames([code], { type: 'language' }).of(code);
    if (!name) return code;
    return name.charAt(0).toLocaleUpperCase(code) + name.slice(1);
  } catch {
    // Intl throws a RangeError for a code that is not a valid BCP 47 tag.
    return code;
  }
};

/**
 * Maps authored Language Options to dropdown entries in authored order. Options without a
 * language, with a language the site does not route, or repeating an earlier language are dropped.
 * Links follow the hreflang URL rule (`buildLocalizedPagePath`).
 */
export const toLanguageOptions = (
  options: ReadonlyArray<LanguageOptionSource | null> | null | undefined,
  {
    currentLanguage,
    defaultLanguage,
    supportedLanguages,
    itemPath,
    availability,
  }: ToLanguageOptionsParams
): LanguageSwitcherLanguage[] => {
  const supported = new Set(supportedLanguages.map(normalize));
  const current = normalize(currentLanguage);
  const fallback = normalize(defaultLanguage);
  const seen = new Set<string>();

  return (options ?? []).flatMap((option) => {
    const rawCode = option?.languageCode?.value?.trim();
    if (!option?.id || !rawCode) return [];

    const code = normalize(rawCode);
    if (!supported.has(code) || seen.has(code)) return [];
    seen.add(code);

    const isCurrent = code === current;
    const languagePath = availability?.[code];
    const isAvailable = !availability || isCurrent || code === fallback || Boolean(languagePath);

    return [
      {
        id: option.id,
        lang: rawCode,
        label: option.label?.value?.trim() || getLanguageDisplayName(rawCode),
        href: buildLocalizedPagePath({
          path: languagePath ?? itemPath ?? '/',
          locale: rawCode,
          defaultLocale: defaultLanguage,
        }),
        isCurrent: isCurrent || undefined,
        isDisabled: !isAvailable || undefined,
      },
    ];
  });
};
