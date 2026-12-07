import { JSX } from 'react';
import { useTranslations } from 'next-intl';
import { getLanguageSwitcherOptions } from '@/components/foundation/language/language-switcher';
import { LanguageSwitcher } from '@/design-system/atoms/LanguageSwitcher';
import type { LanguageSwitcherProps } from './language-switcher.props';

// Dictionary phrase (Dictionary/Navigation/Language): the dropdown's name when AriaLabel is empty.
const LANGUAGE_KEY = 'language';
const LANGUAGE_FALLBACK = 'Language';

const MISSING_DATASOURCE_HINT = (
  <span className="is-empty-hint">Missing Language Switcher Datasource</span>
);

const NO_OPTIONS_HINT = (
  <span className="is-empty-hint">
    Add Language Option items with a supported Language Code under this Language Switcher. Only
    languages this page has a version in are listed.
  </span>
);

/**
 * Language Switcher: a dropdown of the authored Language Options, linking to this page in each
 * language it has a version in.
 */
export const Default = ({ fields, params, page }: LanguageSwitcherProps): JSX.Element | null => {
  const isEditing = page.mode.isEditing;
  // The dictionary is namespaced by site in src/i18n/request.ts.
  const t = useTranslations(page.siteName);
  const datasource = fields?.data?.datasource;

  if (!datasource || Object.keys(datasource).length === 0) {
    return isEditing ? MISSING_DATASOURCE_HINT : null;
  }

  const languages = getLanguageSwitcherOptions(page, fields);

  if (languages.length === 0) return isEditing ? NO_OPTIONS_HINT : null;

  const label =
    datasource.ariaLabel?.value?.trim() ||
    (t.has(LANGUAGE_KEY) ? t(LANGUAGE_KEY) : LANGUAGE_FALLBACK);

  return (
    <div
      id={params.RenderingIdentifier || undefined}
      className={params.styles?.trim() || undefined}
    >
      <LanguageSwitcher languages={languages} label={label} />
    </div>
  );
};
