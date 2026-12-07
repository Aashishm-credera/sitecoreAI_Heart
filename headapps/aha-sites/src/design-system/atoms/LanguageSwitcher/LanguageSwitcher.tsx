'use client';

import { useContext, useRef, type KeyboardEvent, type MouseEvent } from 'react';
import { AhaIcon } from '@/design-system/design/icons';
import { readLengthToken } from '@/design-system/lib/css-length';
import { LinkDropdown } from '@/design-system/molecules/LinkDropdown';
import { LanguageSwitcherOpenContext } from './language-switcher-context';
import type { LanguageSwitcherProps } from './language-switcher.props';
import { CONTROL, PANEL } from './language-switcher-styles';

function activateLink(event: KeyboardEvent<HTMLDivElement>) {
  if (event.defaultPrevented || !(event.target instanceof HTMLAnchorElement)) return;
  // Swallowing Enter and Space before they become a click keeps LinkDropdown from closing.
  if (event.target.getAttribute('aria-disabled') === 'true') {
    if (event.key === 'Enter' || event.key === ' ') event.preventDefault();
    return;
  }
  if (event.key !== ' ') return;
  event.preventDefault();
  if (!event.repeat) event.target.click();
}

function preventNavigation(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault();
}

/** Language disclosure for a brand-coloured navigation surface. */
export function LanguageSwitcher({
  languages,
  label,
  className = '',
  open,
  defaultOpen = false,
  onOpenChange,
}: LanguageSwitcherProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  // A switcher authored into a navigation's slot gets no props from it, so it joins the
  // navigation's dropdown state (one open at a time, with the page overlay) through context.
  const shared = useContext(LanguageSwitcherOpenContext);
  const currentLanguage = languages.find((language) => language.isCurrent);
  const panelOffset = () => {
    const wrapper = wrapperRef.current;
    const trigger = wrapper?.querySelector('button');
    const nav = wrapper?.closest('nav');
    const gap = readLengthToken(wrapper ?? document.documentElement, '--aha-space-20');
    // The trigger can sit above the bar's bottom edge, especially when other controls wrap.
    return (
      gap +
      (nav && trigger
        ? Math.max(0, nav.getBoundingClientRect().bottom - trigger.getBoundingClientRect().bottom)
        : 0)
    );
  };

  if (languages.length === 0) return null;

  return (
    <div
      ref={wrapperRef}
      onKeyDownCapture={activateLink}
      className={`inline-flex min-w-0 ${className}`}
    >
      <LinkDropdown
        open={open ?? shared?.open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange ?? shared?.onOpenChange}
        triggerLabel={currentLanguage?.label ?? label}
        navigationLabel={label}
        sideOffset={panelOffset}
        collisionAvoidance={{ side: 'none', align: 'shift' }}
        popupClassName={PANEL}
        trigger={
          <button type="button" className={CONTROL}>
            <AhaIcon name="interface/maps-travel/globe-02" size="sm" aria-hidden />
            <span
              lang={currentLanguage?.lang}
              data-language-label=""
              className="min-w-0 wrap-anywhere"
            >
              {currentLanguage?.label ?? label}
            </span>
          </button>
        }
        items={languages.map((language) => ({
          id: language.id,
          label: (
            <span className="flex w-full min-w-0 items-center justify-between gap-(--aha-spacing-gap-sm)">
              <span className="min-w-0 wrap-anywhere">{language.label}</span>
              {language.isCurrent && (
                <AhaIcon name="interface/general/check" size="sm" aria-hidden />
              )}
            </span>
          ),
          link: language.isDisabled ? (
            // Like a disabled Button link: still focusable, so screen readers announce it as
            // unavailable. pointer-events-none keeps a click from closing the dropdown.
            <a
              href={language.href}
              hrefLang={language.lang}
              lang={language.lang}
              aria-disabled="true"
              onClick={preventNavigation}
              className="pointer-events-none aria-disabled:text-aha-text-default-disabled"
            >
              {language.label}
            </a>
          ) : (
            <a
              href={language.href}
              hrefLang={language.lang}
              lang={language.lang}
              aria-current={language.isCurrent ? 'true' : undefined}
              className="aria-[current=true]:bg-aha-surface-default-secondary [&[aria-current=true]_.link-dropdown-item-content]:bg-aha-surface-default-secondary"
            >
              {language.label}
            </a>
          ),
        }))}
      />
    </div>
  );
}
