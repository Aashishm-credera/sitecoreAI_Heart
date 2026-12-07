'use client';

import { useId, type ReactNode } from 'react';
import { BaseActionLink } from '@/design-system/atoms/BaseActionLink';
import { AhaIcon } from '@/design-system/design/icons';
import { cn } from '@/design-system/lib/cn';
import { DomainDropdownList } from '@/design-system/molecules/DomainDropdown';
import { useGlobalNavigation } from './global-navigation-context';
import { LEVEL_ENTER, ROW_INTERACTION } from './global-navigation-styles';
import { GlobalNavigationBack, GlobalNavigationDivider } from './GlobalNavigationParts';
import type { GlobalNavigationUtilityProps } from './global-navigation.props';

const SITES = 'sites';
const LANGUAGES = 'languages';
const ROW = `flex min-h-(--aha-size-md) w-full items-center rounded-(--aha-radius-md) px-(--aha-spacing-inset-sm) text-aha-text-default-secondary ${ROW_INTERACTION}`;

function UtilityDrawer({
  id,
  utilityId,
  title,
  children,
}: {
  id: string;
  utilityId: string;
  title: ReactNode;
  children: (titleId: string) => ReactNode;
}) {
  const nav = useGlobalNavigation();
  const titleId = useId();

  return (
    <div
      id={id}
      className={cn(
        'flex flex-col gap-(--aha-spacing-gap-md)',
        nav.utilityId !== utilityId && 'hidden',
        LEVEL_ENTER
      )}
    >
      <GlobalNavigationBack target={`utility:${utilityId}`} describedBy={titleId} />
      <GlobalNavigationDivider />
      <p
        id={titleId}
        className="m-0 px-(--aha-spacing-inset-sm) py-(--aha-spacing-inset-lg) text-label-lg text-aha-text-default-secondary"
      >
        {title}
      </p>
      {children(titleId)}
    </div>
  );
}

/**
 * The Utility Navigation (#242380) items the compact drawer repeats below the menus: its Page
 * Link List (Utility Nav Links), its Secondary Link and the Language Switcher. #242380 owns the
 * data and the wide-screen bar; wide screens hide this.
 */
export function GlobalNavigationUtility({
  siteLinks,
  secondaryLink,
  languages,
}: GlobalNavigationUtilityProps) {
  const nav = useGlobalNavigation();
  const sitesId = useId();
  const languagesId = useId();
  const currentLanguage = languages?.find((language) => language.isCurrent);

  return (
    <div className="contents lg:hidden">
      <div
        className={cn(
          'flex flex-col gap-(--aha-spacing-gap-md)',
          nav.level !== 'menus' && 'hidden',
          LEVEL_ENTER
        )}
      >
        {(siteLinks || secondaryLink) && (
          <>
            <GlobalNavigationDivider />
            <div className="flex flex-col gap-(--aha-spacing-inset-sm)">
              {siteLinks && (
                <button
                  type="button"
                  data-nav-trigger={`utility:${SITES}`}
                  aria-expanded={nav.utilityId === SITES}
                  aria-controls={sitesId}
                  onClick={() => nav.selectUtility(SITES)}
                  className={`${ROW} cursor-pointer text-start`}
                >
                  <span className="text-label-lg">{siteLinks.label}</span>
                </button>
              )}
              {secondaryLink && (
                <BaseActionLink link={secondaryLink} className={ROW}>
                  <span className="text-label-lg">{secondaryLink.text}</span>
                </BaseActionLink>
              )}
            </div>
          </>
        )}
        {languages && currentLanguage && (
          <>
            <GlobalNavigationDivider />
            <button
              type="button"
              data-nav-trigger={`utility:${LANGUAGES}`}
              aria-expanded={nav.utilityId === LANGUAGES}
              aria-controls={languagesId}
              onClick={() => nav.selectUtility(LANGUAGES)}
              className={`${ROW} cursor-pointer text-start`}
            >
              <span className="sr-only">{nav.labels.language}: </span>
              <span className="text-label-lg">{currentLanguage.label}</span>
            </button>
          </>
        )}
      </div>
      {siteLinks && (
        <UtilityDrawer id={sitesId} utilityId={SITES} title={siteLinks.label}>
          {(titleId) => (
            <>
              {siteLinks.disclaimer && (
                <p className="m-0 px-(--aha-spacing-inset-sm) text-body-xs text-aha-text-default-secondary">
                  {siteLinks.disclaimer}
                </p>
              )}
              <DomainDropdownList
                items={siteLinks.items}
                aria-labelledby={titleId}
                className="gap-(--aha-spacing-gap-xs)"
              />
            </>
          )}
        </UtilityDrawer>
      )}
      {languages && (
        <UtilityDrawer id={languagesId} utilityId={LANGUAGES} title={nav.labels.language}>
          {(titleId) => (
            <ul
              aria-labelledby={titleId}
              className="m-0 flex list-none flex-col gap-(--aha-spacing-gap-xs) p-0"
            >
              {languages.map((language) => (
                <li key={language.id}>
                  <a
                    href={language.href}
                    hrefLang={language.lang}
                    lang={language.lang}
                    aria-current={language.isCurrent ? 'true' : undefined}
                    className={cn(
                      'flex items-center justify-between gap-(--aha-spacing-gap-sm) rounded-(--aha-radius-sm) px-(--aha-spacing-inset-sm) py-(--aha-spacing-inset-sm) text-aha-text-default-primary no-underline',
                      language.isCurrent && 'bg-aha-surface-default-secondary',
                      ROW_INTERACTION
                    )}
                  >
                    <span className="text-body-sm">{language.label}</span>
                    {language.isCurrent && (
                      <AhaIcon name="interface/general/check" size="md" aria-hidden />
                    )}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </UtilityDrawer>
      )}
    </div>
  );
}
