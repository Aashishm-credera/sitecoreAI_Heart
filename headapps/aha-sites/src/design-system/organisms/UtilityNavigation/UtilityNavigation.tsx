'use client';

import { useEffect, useState, type KeyboardEvent } from 'react';
import { BaseActionLink, OPEN_MODAL_EVENT } from '@/design-system/atoms/BaseActionLink';
import { Button, ButtonAction } from '@/design-system/atoms/BaseButton';
import {
  LanguageSwitcher,
  LanguageSwitcherOpenContext,
} from '@/design-system/atoms/LanguageSwitcher';
import { PAGE_OVERLAY } from '@/design-system/lib/motion';
import { DomainDropdown } from '@/design-system/molecules/DomainDropdown';
// The file, not the NavLinkList index, which does not export it.
import {
  EMPTY_LINK_PLACEHOLDER,
  NavLinkAnchor,
} from '@/design-system/organisms/NavLinkList/NavLinkAnchor';
import type { UtilityNavigationLink, UtilityNavigationProps } from './utility-navigation.props';
import { CONTROL, EDITING_SLOT, EMERGENCY_CONTROL } from './utility-navigation-styles';

/** Links also support Space activation, as required for the utility navigation controls. */
function activateLink(event: KeyboardEvent<HTMLElement>) {
  if (event.key !== ' ' || !(event.target instanceof HTMLAnchorElement)) return;
  event.preventDefault();
  if (!event.repeat) event.target.click();
}

const EDITING_SITES_KEY = 'aha-utility-navigation-editing-sites';

function sameTab(link: UtilityNavigationLink) {
  return 'href' in link ? { ...link, target: '_self' } : { ...link, hasPopup: 'dialog' as const };
}

/** Place after EmergencyBanner in the header; the absolute bar follows it and scrolls away. */
export function UtilityNavigation({
  id,
  className = '',
  label,
  siteLinks,
  secondaryLink,
  socialProof,
  center,
  end,
  languages,
  languageLabel,
  emergencyLink,
  isEditing = false,
}: UtilityNavigationProps) {
  const [open, setOpen] = useState<'sites' | 'languages' | null>(null);
  // Page Builder reloads the canvas after every save; reopen the panel the author was editing.
  useEffect(() => {
    if (!isEditing) return;
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- storage is read after hydration
      if (window.sessionStorage.getItem(EDITING_SITES_KEY)) setOpen('sites');
    } catch {
      // Storage denied: the panel starts closed.
    }
  }, [isEditing]);

  useEffect(() => {
    if (!isEditing) return;
    try {
      if (open === 'sites') window.sessionStorage.setItem(EDITING_SITES_KEY, '1');
      else window.sessionStorage.removeItem(EDITING_SITES_KEY);
    } catch {
      // Storage denied: the panel closes on reload.
    }
  }, [isEditing, open]);

  useEffect(() => {
    // A portalled dropdown must close when its desktop trigger disappears on M/S.
    const wide = window.matchMedia('(width >= 64rem)');
    const closeOnCompact = () => {
      if (!wide.matches) setOpen(null);
    };
    wide.addEventListener('change', closeOnCompact);
    return () => wide.removeEventListener('change', closeOnCompact);
  }, []);

  const languagesOpen = {
    open: open === 'languages',
    onOpenChange: (next: boolean) => setOpen(next ? 'languages' : null),
  };

  return (
    // A Language Switcher rendering in the center or end slot joins the bar's dropdown state.
    <LanguageSwitcherOpenContext value={languagesOpen}>
      <nav
        id={id}
        aria-label={label}
        data-utility-navigation=""
        className={`${isEditing ? 'relative' : 'absolute inset-x-0 top-auto'} z-50 rounded-b-(--aha-radius-10) bg-aha-surface-brand-brand-1 text-aha-text-inverse-primary ${className}`}
      >
        <div
          onKeyDownCapture={activateLink}
          className="flex w-full items-center justify-center gap-(--aha-spacing-gap-lg) px-(--aha-spacing-inset-sm) py-(--aha-spacing-inset-xs) lg:grid lg:grid-cols-3"
        >
          {/* Figma spaces the bar's items gap-xl apart, in both groups. */}
          <div className="hidden min-w-0 items-center gap-(--aha-spacing-gap-xl) lg:flex lg:justify-self-start">
            {siteLinks && (
              <DomainDropdown
                {...siteLinks}
                open={open === 'sites'}
                onOpenChange={(next) => setOpen(next ? 'sites' : null)}
                isEditing={isEditing}
              />
            )}
            {isEditing && secondaryLink?.field ? (
              <NavLinkAnchor
                navLink={{
                  id: 'secondary-link',
                  text: secondaryLink.field.value?.text ?? '',
                  field: secondaryLink.field,
                }}
                isEditing
                className={CONTROL}
              />
            ) : (
              secondaryLink && (
                <BaseActionLink
                  link={sameTab(secondaryLink)}
                  aria-current={secondaryLink.isCurrent ? 'page' : undefined}
                  className={CONTROL}
                >
                  <span className="min-w-0 wrap-anywhere">{secondaryLink.text}</span>
                </BaseActionLink>
              )
            )}
          </div>
          {socialProof && (
            <p className="m-0 hidden min-w-0 flex-1 text-center text-body-xs wrap-anywhere lg:block">
              {socialProof}
            </p>
          )}
          {center && (
            <div
              className={`hidden min-w-0 items-center justify-center lg:col-start-2 lg:flex ${isEditing ? EDITING_SLOT : ''}`}
            >
              {center}
            </div>
          )}
          <div className="flex min-w-0 items-center gap-(--aha-spacing-gap-xl) lg:col-start-3 lg:justify-self-end">
            {end && (
              <div
                className={`hidden min-w-0 items-center lg:flex ${isEditing ? EDITING_SLOT : ''}`}
              >
                {end}
              </div>
            )}
            {languages && languages.length > 0 && (
              <div className="hidden min-w-0 lg:flex">
                <LanguageSwitcher languages={languages} label={languageLabel} {...languagesOpen} />
              </div>
            )}
            {'href' in emergencyLink ? (
              <Button
                variant="secondary"
                link={{ url: emergencyLink.href, title: emergencyLink.text, target: '_self' }}
                linkField={isEditing ? emergencyLink.field : undefined}
                editingPlaceholder={isEditing ? EMPTY_LINK_PLACEHOLDER : undefined}
                icon="interface/arrows/chevron-right"
                isCurrent={emergencyLink.isCurrent}
                styles={EMERGENCY_CONTROL}
              />
            ) : (
              <ButtonAction
                variant="secondary"
                icon="interface/arrows/chevron-right"
                className={EMERGENCY_CONTROL}
                aria-haspopup="dialog"
                aria-current={emergencyLink.isCurrent ? 'page' : undefined}
                onClick={() =>
                  window.dispatchEvent(
                    new CustomEvent(OPEN_MODAL_EVENT, {
                      detail: { modalId: emergencyLink.modalId },
                    })
                  )
                }
              >
                {emergencyLink.text}
              </ButtonAction>
            )}
          </div>
        </div>
      </nav>
      {/* The same blurred page as behind the Global Navigation's menus, fading in and out. */}
      {!isEditing && (
        <div
          aria-hidden="true"
          data-utility-overlay=""
          data-open={open ? '' : undefined}
          className={`${PAGE_OVERLAY} max-lg:hidden`}
        />
      )}
    </LanguageSwitcherOpenContext>
  );
}
