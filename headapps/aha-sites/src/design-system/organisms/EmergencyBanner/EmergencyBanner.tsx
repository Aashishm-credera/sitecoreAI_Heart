'use client';

import { cloneElement, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { AhaIcon, getIconDefinition, isIconName } from '@/design-system/design/icons';
import { Button, ButtonAction } from '@/design-system/atoms/BaseButton';
import { buttonVariants } from '@/design-system/atoms/BaseButton/button-variants';
import { isSafeButtonHref } from '@/design-system/atoms/BaseButton/link-utils';
import { cn } from '@/design-system/lib/cn';
import type { EmergencyBannerProps } from './emergency-banner.props';
import {
  dismissForSession,
  getDismissed,
  getServerDismissed,
  subscribeDismissal,
} from './emergency-banner-session';

const controlClasses = [
  'min-w-0 border-0! rounded-aha-radius-md! bg-transparent! text-aha-text-inverse-primary! hover:text-aha-text-inverse-primary!',
  // Figma's hover blue has no token in either token set yet.
  'hover:bg-[#0d4f6c]! focus-visible:bg-transparent!',
  // Figma's green inner ring represents a transparent 2px offset. Match the banner
  // surface there, followed by the light separator and the shared red focus outline.
  'focus-visible:shadow-[0_0_0_var(--aha-space-2)_var(--color-ahav2-surface-brand-secondary),0_0_0_var(--aha-space-4)_var(--aha-surface-default-primary)]! focus-visible:outline-2 focus-visible:outline-offset-(--aha-space-4)! focus-visible:outline-(--aha-border-focus)!',
  'forced-colors:focus-visible:outline-[Highlight]!',
].join(' ');

const actionClasses = [
  controlClasses,
  'w-full min-h-6! px-aha-spacing-inset-xs! py-aha-spacing-inset-xs! md:py-0! lg:px-aha-spacing-inset-sm!',
  'gap-aha-spacing-gap-sm! text-left! wrap-anywhere whitespace-normal',
  'text-(length:--aha-font-size-label-xs)! leading-(--aha-font-line-height-label-xs)! font-(--aha-font-weight-label)!',
  'md:text-(length:--aha-font-size-text-sm)! md:leading-(--aha-font-line-height-text-sm)!',
].join(' ');

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** The first element after `root` that Tab can reach: shown, not inert, not inside it. */
function nextFocusable(root: HTMLElement) {
  return Array.from(root.ownerDocument.querySelectorAll<HTMLElement>(FOCUSABLE)).find(
    (element) =>
      !root.contains(element) &&
      root.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING &&
      !element.closest('[inert]') &&
      element.getClientRects().length > 0 &&
      getComputedStyle(element).visibility !== 'hidden'
  );
}

export function EmergencyBanner({
  enabled,
  message,
  messageField,
  action,
  icon,
  dismissible = true,
  isPageEditing = false,
  dismissText = 'Dismiss',
  dismissAccessibleLabel = 'Dismiss emergency notice',
  regionLabel = 'Emergency notice',
  id,
  className,
}: EmergencyBannerProps) {
  const dismissed = useSyncExternalStore(subscribeDismissal, getDismissed, getServerDismissed);
  const [exiting, setExiting] = useState(false);
  const dismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(
    () => () => {
      if (dismissTimer.current !== null) clearTimeout(dismissTimer.current);
    },
    []
  );

  if (
    enabled !== true ||
    (dismissed && !exiting && !isPageEditing) ||
    (!message?.trim() && !isPageEditing) ||
    !isIconName(icon) ||
    (action.kind === 'link' && (!action.href || !isSafeButtonHref(action.href)))
  ) {
    return null;
  }

  function dismiss() {
    if (isPageEditing || exiting) return;
    // The banner goes inert at once, which would drop focus to the page body. Focus moves on to
    // where Tab would have taken it, so keyboard and screen reader users keep their place.
    const root = rootRef.current;
    if (root?.contains(document.activeElement)) nextFocusable(root)?.focus();
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setExiting(true);
      // Transition B is 250ms. A timer also completes dismissal when transitionend is lost.
      dismissTimer.current = setTimeout(() => setExiting(false), 250);
    }
    dismissForSession();
  }

  function activateLinkWithSpace(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === ' ' && event.target instanceof HTMLAnchorElement) {
      event.preventDefault();
      if (!event.repeat) event.target.click();
    }
  }

  const content = (
    <>
      {icon && <AhaIcon name={icon} size="sm" aria-hidden="true" />}
      {messageField ? (
        <Text tag="span" field={messageField} className="min-w-0 text-left wrap-anywhere" />
      ) : (
        <span className="min-w-0 text-left wrap-anywhere">{message}</span>
      )}
      {action.kind !== 'text' && (
        <AhaIcon
          name="interface/arrows/chevron-right"
          size="sm"
          aria-hidden="true"
          className="hidden md:inline-block"
        />
      )}
    </>
  );
  const visibleDismissText = dismissText?.trim() || 'Dismiss';
  const accessibleDismissLabel = dismissAccessibleLabel.includes(visibleDismissText)
    ? dismissAccessibleLabel
    : visibleDismissText;
  const linkStyles = cn(
    actionClasses,
    'button-icon-right after:hidden! md:after:inline-block!',
    icon &&
      'pl-[calc(var(--aha-icon-size-sm)+var(--aha-spacing-gap-sm)+var(--aha-spacing-inset-xs))]! lg:pl-[calc(var(--aha-icon-size-sm)+var(--aha-spacing-gap-sm)+var(--aha-spacing-inset-sm))]!'
  );
  const chevron = getIconDefinition('interface/arrows/chevron-right');

  return (
    <div
      ref={rootRef}
      id={id}
      className={cn(
        // Keep emergency information and dismissal above the navigation's page blur (z-45).
        "relative z-50 group/emergency grid grid-rows-[1fr] transition-[grid-template-rows] duration-250 ease-[cubic-bezier(0.22,0.72,0.22,1)] data-[exiting]:grid-rows-[0fr] motion-reduce:transition-none [&_code[type='text/sitecore']]:hidden",
        className
      )}
      data-exiting={exiting || undefined}
      inert={exiting || undefined}
      aria-hidden={exiting || undefined}
    >
      <div className="min-h-0 group-data-[exiting]/emergency:overflow-clip">
        <section
          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-aha-spacing-gap-lg bg-ahav2-surface-brand-secondary px-aha-spacing-inset-md py-aha-spacing-inset-sm font-(family-name:--aha-font-family-body) font-(--aha-font-weight-label) text-aha-text-inverse-primary transition-transform duration-250 ease-[cubic-bezier(0.22,0.72,0.22,1)] group-data-[exiting]/emergency:-translate-y-full md:grid-cols-[minmax(0,1fr)_minmax(0,6fr)_minmax(0,1fr)] md:gap-0 motion-reduce:transition-none"
          aria-label={regionLabel.trim() || 'Emergency notice'}
        >
          {action.kind === 'link' ? (
            <div
              onKeyDownCapture={activateLinkWithSpace}
              className={cn(
                'relative flex min-w-0 max-w-full md:col-start-2 md:justify-self-center',
                !dismissible && 'col-span-2 md:col-span-1'
              )}
            >
              {action.linkElement ? (
                // Keep CMS navigation and inline editing, using the gallery's shared styles.
                cloneElement(action.linkElement, {
                  role: 'link',
                  className: buttonVariants({
                    variant: 'link',
                    className: `component link-button icon-chevron-right ${linkStyles}`,
                  }),
                  'aria-label': message ?? undefined,
                  'data-icon-name': 'interface/arrows/chevron-right',
                  'data-icon-color-mode': chevron.colorMode,
                  style: {
                    '--button-icon-image': `url("${chevron.assetPath}")`,
                  } as CSSProperties,
                  children: messageField ? <Text tag="span" field={messageField} /> : message,
                })
              ) : (
                <Button
                  variant="link"
                  link={{ url: action.href!, title: message ?? '', target: '_blank' }}
                  icon="interface/arrows/chevron-right"
                  styles={linkStyles}
                />
              )}
              {icon && (
                <AhaIcon
                  name={icon}
                  size="sm"
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-aha-spacing-inset-xs -translate-y-1/2 lg:left-aha-spacing-inset-sm"
                />
              )}
            </div>
          ) : action.kind === 'dialog' ? (
            <ButtonAction
              variant="link"
              className={cn(
                actionClasses,
                'md:col-start-2 md:w-auto md:justify-self-center',
                !dismissible && 'col-span-2 md:col-span-1'
              )}
              aria-haspopup={action.ariaHasPopup ?? 'dialog'}
              onClick={action.onOpenDialog}
            >
              {content}
            </ButtonAction>
          ) : (
            <div
              className={cn(
                'flex min-w-0 items-center gap-aha-spacing-gap-sm text-(length:--aha-font-size-label-xs) leading-(--aha-font-line-height-label-xs) md:col-start-2 md:justify-self-center md:text-(length:--aha-font-size-text-sm) md:leading-(--aha-font-line-height-text-sm)',
                !dismissible && 'col-span-2 md:col-span-1'
              )}
            >
              {content}
            </div>
          )}
          {dismissible && (
            <ButtonAction
              variant="link"
              className={cn(
                controlClasses,
                'min-h-11! min-w-11 gap-aha-spacing-gap-xs! p-aha-spacing-inset-xs! text-(length:--aha-font-size-label-xs)! leading-(--aha-font-line-height-label-xs)! font-(--aha-font-weight-label)! md:col-start-3 md:min-h-6! md:min-w-6 md:justify-self-end md:px-aha-spacing-inset-sm! md:py-0!'
              )}
              aria-label={accessibleDismissLabel}
              onClick={dismiss}
            >
              <AhaIcon name="interface/general/x" size="sm" aria-hidden="true" />
              <span className="hidden min-w-0 wrap-anywhere md:inline">{visibleDismissText}</span>
            </ButtonAction>
          )}
        </section>
      </div>
    </div>
  );
}
