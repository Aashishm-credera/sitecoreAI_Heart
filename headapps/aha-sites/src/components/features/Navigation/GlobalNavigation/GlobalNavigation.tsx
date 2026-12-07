import { JSX } from 'react';
import { AppPlaceholder, NextImage } from '@sitecore-content-sdk/nextjs';
import type { Field } from '@sitecore-content-sdk/nextjs';
import { useTranslations } from 'next-intl';
import {
  findLanguageSwitcher,
  getLanguageSwitcherOptions,
} from '@/components/foundation/language/language-switcher';
import {
  findUtilityNavigation,
  getUtilityNavigationLinks,
} from '@/components/foundation/utility-navigation/utility-navigation';
import {
  GlobalNavigation,
  GlobalNavigationUtility,
} from '@/design-system/organisms/GlobalNavigation';
import type { GlobalNavigationLabels } from '@/design-system/organisms/GlobalNavigation';
import { getImageAlt } from '@/components/foundation/image/image-field';
import { isHiddenInPageEditing } from '@/components/foundation/partial-design/partial-design';
import { hasPlaceholderContent } from '@/components/foundation/placeholder/placeholder-content';
import { getDatasource, getFieldValue } from '@/lib/component-props';
import type { CompatibleField } from '@/lib/component-props';
import type { GlobalNavigationProps } from './global-navigation.props';

const MENUS_PLACEHOLDER = 'global-nav-menus';
const TOP_RIGHT_PLACEHOLDER = 'nav-top-right';

// Dictionary phrases (Dictionary/Navigation) for the visible text of the bar and the drawer.
const LABEL_KEYS = {
  menuText: 'menu',
  closeText: 'close',
  back: 'back',
  viewAll: 'viewAll',
  language: 'language',
} as const satisfies Partial<Record<keyof GlobalNavigationLabels, string>>;

// Used when an Accessibility Field is cleared on the datasource.
const NAV_LABEL = 'Main';
const HOME_LABEL = 'Home';
const HOME_HREF = '/';
const LOGO_SIZES = '160px';

const getText = (field: CompatibleField<Field<string>> | undefined): string | undefined =>
  getFieldValue(field)?.value?.trim() || undefined;

export const Default = ({
  fields,
  params,
  page,
  rendering,
  componentMap,
}: GlobalNavigationProps): JSX.Element | null => {
  // The dictionary is namespaced by site in src/i18n/request.ts.
  const t = useTranslations(page.siteName);

  // On a page it comes from the Header partial design and can't be edited there, so Page
  // Builder hides it; authors edit it in the partial design.
  if (isHiddenInPageEditing(page)) {
    return null;
  }

  const isEditing = page.mode.isEditing;
  const datasource = getDatasource(fields);
  const logoField = getFieldValue(datasource?.Logo);
  const hasLogo = Boolean(logoField?.value?.src);
  const logoAlt = getImageAlt(logoField);

  // Missing phrases and empty fields fall back to the organism's English defaults.
  const labels = {
    ...Object.fromEntries(
      Object.entries(LABEL_KEYS).flatMap(([label, key]) => (t.has(key) ? [[label, t(key)]] : []))
    ),
    ...Object.fromEntries(
      Object.entries({
        openMenu: getText(datasource?.OpenMenuAriaLabel),
        closeMenu: getText(datasource?.CloseMenuAriaLabel),
        backLabel: getText(datasource?.BackAriaLabel),
      }).filter(([, value]) => value)
    ),
  } as Partial<GlobalNavigationLabels>;

  // Dynamic so each placeholder key is unique to this rendering.
  const menusPlaceholder = `${MENUS_PLACEHOLDER}-${params.DynamicPlaceholderId}`;
  const topRightPlaceholder = `${TOP_RIGHT_PLACEHOLDER}-${params.DynamicPlaceholderId}`;
  const hasMenus = hasPlaceholderContent(rendering, MENUS_PLACEHOLDER);
  const hasTopRight = hasPlaceholderContent(rendering, TOP_RIGHT_PLACEHOLDER);

  // The compact drawer repeats the Utility Navigation's domain dropdown, Secondary Link and
  // Language Switcher. Their content comes from the page's own renderings, so it is authored once;
  // the drawer copy is edited there, not here.
  const utilityNavigation = findUtilityNavigation(page);
  const utilityLinks = utilityNavigation && getUtilityNavigationLinks(utilityNavigation);
  const languages = getLanguageSwitcherOptions(page, findLanguageSwitcher(page));
  const utility = {
    ...utilityLinks,
    languages: languages.length ? languages : undefined,
  };

  return (
    <>
      {isEditing && !datasource && (
        <span className="is-empty-hint">Missing Global Navigation Datasource</span>
      )}
      <GlobalNavigation
        id={params.RenderingIdentifier || undefined}
        className={params.styles?.trim() || undefined}
        label={getText(datasource?.AriaLabel) ?? NAV_LABEL}
        logo={{
          href: HOME_HREF,
          // The link names where it goes; the logo's alt text names the brand.
          label: getText(datasource?.LogoAriaLabel) ?? (logoAlt ? `${logoAlt} home` : HOME_LABEL),
          // Without a Logo the organism draws the AHA wordmark. Page Builder always gets the
          // field so authors can pick one.
          image:
            hasLogo || isEditing ? (
              <NextImage
                field={logoField}
                // The link carries the accessible name, so the image itself is decorative.
                alt=""
                sizes={LOGO_SIZES}
                className="h-(--aha-size-md) w-auto"
              />
            ) : undefined,
        }}
        labels={labels}
        isEditing={isEditing}
        utility={
          (utility.siteLinks || utility.secondaryLink || utility.languages) && (
            <GlobalNavigationUtility {...utility} />
          )
        }
        topRight={
          // Empty placeholders must not add markup to the published page.
          (hasTopRight || isEditing) && (
            <AppPlaceholder
              page={page}
              componentMap={componentMap}
              name={topRightPlaceholder}
              rendering={rendering}
            />
          )
        }
      >
        {(hasMenus || isEditing) && (
          <AppPlaceholder
            page={page}
            componentMap={componentMap}
            name={menusPlaceholder}
            rendering={rendering}
          />
        )}
      </GlobalNavigation>
    </>
  );
};
