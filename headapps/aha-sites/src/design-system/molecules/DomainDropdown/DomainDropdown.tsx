'use client';

import { useId, useRef, useState } from 'react';
import { BaseActionLink, type ActionTarget } from '@/design-system/atoms/BaseActionLink';
import { AhaIcon } from '@/design-system/design/icons';
import { readLengthToken } from '@/design-system/lib/css-length';
import { FOCUS_RING } from '@/design-system/lib/focus-ring';
import { POPUP_MOTION } from '@/design-system/lib/motion';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  type PopoverActions,
} from '@/design-system/ui/popover';
import type { DomainDropdownItem, DomainDropdownProps } from './domain-dropdown.props';

/*
 * Class strings are joined, not merged: cn() drops a text-label-* utility that sits beside a
 * text colour.
 */

/**
 * Figma's Utility Navigation dropdown link: white on the red bar, darkened while open. The same
 * control as the bar's Language Switcher, so its label wraps rather than truncating too.
 */
const TRIGGER = `inline-flex min-w-0 max-w-full cursor-pointer items-center justify-center gap-(--aha-spacing-gap-xs) rounded-(--aha-radius-md) px-(--aha-spacing-inset-sm) py-(--aha-spacing-inset-xs) text-label-xs text-aha-text-inverse-primary whitespace-normal wrap-anywhere transition-colors duration-(--aha-transition-control-duration) ease-(--aha-transition-control-easing) hover:bg-aha-surface-default-transparent-hover active:bg-aha-surface-default-transparent-hover data-popup-open:bg-aha-surface-default-transparent-hover ${FOCUS_RING}`;

const PANEL = [
  // Figma: at most 65% of the viewport's height, and never past the ticket's 530px; a shorter
  // list hugs its content, a longer one scrolls inside the panel. Below about 200px of panel
  // (a landscape phone, 400% zoom) the cap goes and the panel scrolls with the page instead, so
  // no content is trapped in a tiny scroll box (WCAG 1.4.10 Reflow).
  'flex max-h-[min(33.125rem,65dvh)] flex-col overflow-hidden outline-none [@media(max-height:19.25rem)]:max-h-none',
  'rounded-(--aha-radius-xl) border border-aha-border-default-secondary bg-aha-surface-default-primary text-aha-text-default-primary shadow-aha-elevation-high-neutral',
  // The bar's dropdowns open and close alike: the Language Switcher's panel moves the same way.
  POPUP_MOTION,
].join(' ');

/*
 * Sites sit flush against each other and the ring is drawn outside, as Figma draws it, so a
 * focused site is lifted over its neighbours. Otherwise a hovered neighbour paints over the ring.
 */
const SITE = `flex flex-col gap-(--aha-spacing-gap-sm) rounded-(--aha-radius-md) px-(--aha-spacing-inset-sm) py-(--aha-spacing-inset-md) transition-colors duration-(--aha-transition-control-duration) ease-(--aha-transition-control-easing) hover:bg-aha-surface-default-primary-hover focus-visible:relative focus-visible:z-10 ${FOCUS_RING}`;

/** Domain URL (8) is the target URL itself, so the domain shown is its host. */
function domainOf(link: ActionTarget) {
  if (!('href' in link)) return undefined;
  try {
    return new URL(link.href).host.replace(/^www\./, '');
  } catch {
    return undefined;
  }
}

/*
 * The whole site is pressable, but only its title names it; the domain and description are read
 * as its description, so a screen reader hears the name first and gets no extra stops. In Page
 * Builder the site is a plain row: its title is the editable link the rendering passes in, and
 * one link can't hold another.
 */
function DomainDropdownSite({
  title,
  description,
  link,
  isEditing,
  onNavigate,
}: Omit<DomainDropdownItem, 'id'> & { isEditing?: boolean; onNavigate?: () => void }) {
  const titleId = useId();
  const domainId = useId();
  const descriptionId = useId();
  const domain = domainOf(link);
  const describedBy = [domain && domainId, description && descriptionId].filter(Boolean).join(' ');

  const content = (
    <>
      {/* Copy wraps and never truncates, a long domain included. */}
      <span
        id={titleId}
        className="text-label-sm [overflow-wrap:anywhere] text-aha-text-default-primary"
      >
        {title}
      </span>
      {domain && (
        <span className="flex items-center gap-(--aha-spacing-gap-xs) text-label-xs text-aha-text-default-quaternary">
          <span id={domainId} className="min-w-0 [overflow-wrap:anywhere]">
            {domain}
          </span>
          <AhaIcon
            name="interface/general/link-external-01"
            size="sm"
            className="shrink-0"
            aria-hidden
          />
        </span>
      )}
      {description && (
        <span
          id={descriptionId}
          className="text-body-xs [overflow-wrap:anywhere] text-pretty text-aha-text-default-secondary"
        >
          {description}
        </span>
      )}
    </>
  );

  if (isEditing) return <div className={SITE}>{content}</div>;

  return (
    <BaseActionLink
      link={link}
      onClick={onNavigate}
      aria-labelledby={titleId}
      aria-describedby={describedBy || undefined}
      className={SITE}
    >
      {content}
    </BaseActionLink>
  );
}

/** The sites, as the dropdown lists them and the Global Navigation's compact drawer does. */
export function DomainDropdownList({
  items,
  className = '',
  isEditing,
  onNavigate,
  'aria-labelledby': labelledBy,
}: {
  items: DomainDropdownItem[];
  className?: string;
  isEditing?: boolean;
  onNavigate?: () => void;
  'aria-labelledby'?: string;
}) {
  return (
    <ul aria-labelledby={labelledBy} className={`m-0 flex list-none flex-col p-0 ${className}`}>
      {items.map(({ id, ...site }) => (
        <li key={id}>
          <DomainDropdownSite {...site} isEditing={isEditing} onNavigate={onNavigate} />
        </li>
      ))}
    </ul>
  );
}

/**
 * Figma's redline hangs the panel 20px under the bar it sits in, where the Language Switcher's
 * hangs, so the two line up. The trigger can sit above the bar's bottom edge when other controls
 * wrap, so the gap is measured from the bar.
 */
function barOffset(wrapper: HTMLElement | null) {
  const trigger = wrapper?.querySelector('button');
  const bar = wrapper?.closest('nav');
  const gap = readLengthToken(wrapper ?? document.documentElement, '--aha-space-20');
  return (
    gap +
    (bar && trigger
      ? Math.max(0, bar.getBoundingClientRect().bottom - trigger.getBoundingClientRect().bottom)
      : 0)
  );
}

/**
 * Domain Dropdown (#244987): the American Heart Sites list the Utility Navigation places in its
 * bar. Figma defines it for lg and xl only, so it is hidden below lg, where the Global
 * Navigation's drawer lists the same sites as one of its levels with `DomainDropdownList`.
 *
 * Base UI's popover gives what the ticket asks for: focus moves to the first site, Tab walks the
 * sites in order past the disclaimer, and picking a site, Escape, a press outside or the trigger
 * closes it, focus back on the trigger. Each site goes where its Link field says: the same tab, a
 * new tab, or the Cross-Domain Overlay Modal (#241000).
 *
 * `open` and `onOpenChange` let the Utility Navigation keep one of its dropdowns open at a time
 * and show its overlay behind whichever is.
 */
export function DomainDropdown({
  id,
  className = '',
  label,
  disclaimer,
  items,
  open,
  defaultOpen = false,
  onOpenChange,
  isEditing = false,
}: DomainDropdownProps) {
  const labelId = useId();
  const disclaimerId = useId();
  const panelId = useId();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<PopoverActions>(null);
  // Page Builder's panel is not a Base UI popover, so it keeps its own state when uncontrolled.
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  // Without a label there is nothing to open the list with.
  if (!label) return null;

  const triggerContent = (
    <>
      <span id={labelId} className="min-w-0 wrap-anywhere">
        {label}
      </span>
      <AhaIcon name="interface/arrows/chevron-down" size="sm" aria-hidden />
    </>
  );

  const panelBody = (
    <div className="min-h-0 scroll-py-(--aha-spacing-inset-lg) overflow-y-auto overscroll-contain px-(--aha-spacing-gap-sm) pt-(--aha-spacing-gap-xs) pb-(--aha-spacing-gap-sm) [scrollbar-width:thin]">
      <div className="flex w-(--aha-layout-width-320) flex-col">
        {disclaimer && (
          <p
            id={disclaimerId}
            className="m-0 mb-(--aha-spacing-gap-sm) border-b border-aha-border-default-secondary px-(--aha-spacing-inset-sm) py-(--aha-spacing-inset-lg) text-body-xs text-aha-text-default-secondary"
          >
            {disclaimer}
          </p>
        )}
        <DomainDropdownList
          items={items}
          isEditing={isEditing}
          aria-labelledby={labelId}
          onNavigate={() => actionsRef.current?.close()}
        />
      </div>
    </div>
  );

  if (isEditing) {
    // Page Builder only edits fields inside the rendering's own markup, so the panel isn't
    // portalled: it stays in the bar, 20px under it as when published, and the trigger toggles
    // it. The bar is its positioned ancestor.
    const isOpen = open ?? ownOpen;
    const toggle = () => {
      setOwnOpen(!isOpen);
      onOpenChange?.(!isOpen);
    };
    return (
      <div id={id} className={`hidden min-w-0 lg:flex ${className}`}>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          data-popup-open={isOpen ? '' : undefined}
          onClick={toggle}
          className={TRIGGER}
        >
          {triggerContent}
        </button>
        <div
          id={panelId}
          role="group"
          aria-labelledby={labelId}
          aria-describedby={disclaimer ? disclaimerId : undefined}
          // A class, not the hidden attribute: the panel's flex display would override it.
          className={
            isOpen
              ? `absolute start-(--aha-spacing-inset-sm) top-[calc(100%+var(--aha-space-20))] z-50 ${PANEL}`
              : 'hidden'
          }
        >
          {panelBody}
        </div>
      </div>
    );
  }

  return (
    <div ref={wrapperRef} id={id} className={`hidden min-w-0 lg:flex ${className}`}>
      <Popover
        actionsRef={actionsRef}
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
      >
        <PopoverTrigger type="button" className={TRIGGER}>
          {triggerContent}
        </PopoverTrigger>
        <PopoverContent
          unstyled
          align="start"
          side="bottom"
          sideOffset={() => barOffset(wrapperRef.current)}
          // Under a bar at the top of the page, the panel never flips above it.
          collisionAvoidance={{ side: 'none', align: 'shift' }}
          aria-labelledby={labelId}
          aria-describedby={disclaimer ? disclaimerId : undefined}
          className={PANEL}
        >
          {panelBody}
        </PopoverContent>
      </Popover>
    </div>
  );
}
