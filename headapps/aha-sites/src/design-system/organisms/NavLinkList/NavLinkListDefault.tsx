'use client';

import { useCallback, useId, useRef, useState, useSyncExternalStore } from 'react';
import { FOCUS_RING } from '@/design-system/lib/focus-ring';
import {
  AccordionCardContent,
  AccordionCardItem,
  AccordionCardTrigger,
} from '@/design-system/molecules/Accordion';
import { Accordion } from '@/design-system/ui/accordion';
import { EMPTY_LINK_PLACEHOLDER, NavLinkAnchor } from './NavLinkAnchor';
import type { NavLink, NavLinkListVariantProps } from './nav-link-list.props';

// Same lg boundary used by GlobalNavigation and the generated Tailwind theme.
const WIDE_QUERY = '(width >= 64rem)';
const isWide = () => window.matchMedia(WIDE_QUERY).matches;
const serverWide = () => false;

const PANEL = 'links';

const INTERACTION = `rounded-aha-radius-md hover:bg-aha-surface-default-primary-hover hover:text-aha-text-default-primary active:bg-aha-surface-default-primary-hover ${FOCUS_RING}`;
const TRIM = '[text-box-trim:trim-both] [text-box-edge:cap_alphabetic]';

/**
 * A list link and its text. Secondary by default; the Primary Links style (a class on the root,
 * NAV_LINK_LIST_PRIMARY_CLASS) makes them bold, taller rows. Read from the class so Page Builder
 * can swap the style without a render, and written out in full because Tailwind cannot see an
 * interpolated class. Joined, not merged: cn() drops a text-label-* utility beside a text colour.
 */
const LINK = `inline-flex w-full max-w-full items-center text-left wrap-anywhere px-aha-spacing-inset-sm py-aha-spacing-inset-md in-[.nav-link-list-primary]:py-aha-spacing-inset-lg ${INTERACTION}`;
const LINK_TEXT =
  'text-body-sm in-[.nav-link-list-primary]:text-label-md in-[.nav-link-list-primary]:font-bold in-[.nav-link-list-primary]:[text-box-trim:trim-both] in-[.nav-link-list-primary]:[text-box-edge:cap_alphabetic]';

const HEADING = 'm-0 px-aha-spacing-inset-sm py-aha-spacing-inset-lg text-label-md font-bold';

function LinkItems({ links, isEditing }: { links: NavLink[]; isEditing?: boolean }) {
  return (
    <ul className="m-0 grid list-none p-0">
      {links.map((navLink) => (
        <li key={navLink.id} className="min-w-0">
          <NavLinkAnchor navLink={navLink} isEditing={isEditing} className={LINK}>
            <span className={LINK_TEXT}>{navLink.text || EMPTY_LINK_PLACEHOLDER}</span>
          </NavLinkAnchor>
        </li>
      ))}
    </ul>
  );
}

/** The group's heading: a link when the Primary Link has a destination, text otherwise. */
function HeadingLink({ heading, isEditing }: { heading: NavLink; isEditing?: boolean }) {
  return (
    <NavLinkAnchor
      navLink={heading}
      isEditing={isEditing}
      className={heading.link || isEditing ? `inline-flex w-full items-center ${INTERACTION}` : ''}
    >
      <span className={TRIM}>{heading.text || EMPTY_LINK_PLACEHOLDER}</span>
    </NavLinkAnchor>
  );
}

/**
 * Nav Link List, Default variant: the footer's lists. Without a heading the links render flat at
 * every size. With one, the list is a group: a heading over its links on wide screens, and an
 * accordion item on compact screens, each opening on its own (unlike the Accordion, per the AC). Inside an open item, a Primary Link
 * with a destination becomes "Explore All {heading}", since the heading row only toggles there.
 *
 * The links render once; only the heading has a compact (trigger) and a wide (heading) form, so
 * no link is ever duplicated for screen readers, search or Page Builder.
 */
export function NavLinkListDefault({
  id,
  className = '',
  heading,
  links,
  exploreAllLabel,
  isEditing,
}: NavLinkListVariantProps) {
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const subscribe = useCallback(
    (notify: () => void) => {
      const media = window.matchMedia(WIDE_QUERY);
      const onChange = () => {
        // Move focus before the panel becomes hidden and inert in the React commit.
        const element = root.current;
        const active = document.activeElement;
        if (element && active && element.contains(active)) {
          const trigger = element.querySelector<HTMLButtonElement>(
            '[data-slot="accordion-trigger"]'
          );
          const wideHeading = element.querySelector<HTMLElement>('[data-nav-link-list-heading]');
          if (media.matches && trigger === active) {
            (wideHeading?.querySelector<HTMLElement>('a[href]') ?? wideHeading)?.focus();
          } else if (!media.matches && (!isOpen || wideHeading?.contains(active))) {
            trigger?.focus();
          }
        }
        notify();
      };
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    },
    [isOpen]
  );
  const wide = useSyncExternalStore(subscribe, isWide, serverWide);

  const rootClassName = `component nav-link-list min-w-0 text-aha-text-default-secondary ${className}`;

  // Page Builder keeps groups expanded, with the heading editable at every size.
  if (!heading || isEditing) {
    return (
      <div id={id} className={rootClassName}>
        {heading && (
          <h3 className={HEADING}>
            <HeadingLink heading={heading} isEditing={isEditing} />
          </h3>
        )}
        <div className={heading ? 'pb-aha-spacing-inset-xl' : undefined}>
          <LinkItems links={links} isEditing={isEditing} />
        </div>
      </div>
    );
  }

  return (
    <Accordion
      ref={root}
      id={id}
      multiple
      value={wide || isOpen ? [PANEL] : []}
      onValueChange={(value) => setIsOpen(value.includes(PANEL))}
      className={`relative ${rootClassName} before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-aha-border-default-secondary has-[[data-open]]:before:hidden [&:has([data-open])+[data-slot=accordion]]:before:hidden lg:before:hidden`}
    >
      {/* The shared card look on compact screens; wide screens show a plain, always-open group. */}
      <AccordionCardItem
        value={PANEL}
        className="flex min-h-[calc(var(--aha-space-48)+var(--aha-space-2))] flex-col justify-center lg:min-h-0 lg:rounded-none lg:data-open:bg-transparent"
      >
        <h3 data-nav-link-list-heading tabIndex={-1} className={`hidden lg:block ${HEADING}`}>
          <HeadingLink heading={heading} />
        </h3>
        <AccordionCardTrigger
          aria-controls={panelId}
          className="lg:hidden"
          headerClassName="lg:hidden"
        >
          {heading.text}
        </AccordionCardTrigger>
        {/* Folds like the Accordion's panel on compact screens; always open on wide ones. */}
        <AccordionCardContent
          id={panelId}
          keepMounted
          inert={!wide && !isOpen}
          className="lg:h-auto lg:overflow-visible lg:transition-none"
        >
          <div className="grid gap-0 pt-aha-spacing-gap-md pr-[calc(var(--aha-spacing-inset-md)+var(--aha-spacing-inset-4xl))] pb-aha-spacing-inset-lg pl-aha-spacing-inset-md lg:px-0 lg:pt-0 lg:pb-aha-spacing-inset-xl">
            {heading.link && exploreAllLabel && (
              <NavLinkAnchor
                navLink={heading}
                className={`inline-flex min-h-(--aha-space-40) items-center px-aha-spacing-inset-sm py-aha-spacing-inset-lg text-label-md font-bold wrap-anywhere lg:hidden ${INTERACTION}`}
              >
                <span className={TRIM}>
                  {exploreAllLabel} {heading.text}
                </span>
              </NavLinkAnchor>
            )}
            <LinkItems links={links} />
          </div>
        </AccordionCardContent>
      </AccordionCardItem>
    </Accordion>
  );
}
