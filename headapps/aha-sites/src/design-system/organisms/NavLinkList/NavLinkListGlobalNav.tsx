'use client';

import { useId } from 'react';
import { AhaIcon } from '@/design-system/design/icons';
import { cn } from '@/design-system/lib/cn';
import {
  GlobalNavigationBack,
  GlobalNavigationDivider,
  ROW_INTERACTION,
  useGlobalNavigation,
} from '@/design-system/organisms/GlobalNavigation';
import { EMPTY_LINK_PLACEHOLDER, NavLinkAnchor } from './NavLinkAnchor';
import type { NavLinkListVariantProps } from './nav-link-list.props';

const ROW = `flex w-full rounded-(--aha-radius-md) px-(--aha-spacing-inset-sm) text-aha-text-default-secondary ${ROW_INTERACTION}`;

/**
 * A link row and its text. Secondary by default; the Primary Links style (a class on the root,
 * NAV_LINK_LIST_PRIMARY_CLASS) makes them level 2 rows, as in the Default variant. Read from the
 * class so Page Builder can swap the style without a render, and written out in full because
 * Tailwind cannot see an interpolated class.
 */
const LINK_ROW = `${ROW} py-(--aha-spacing-inset-md) in-[.nav-link-list-primary]:py-(--aha-spacing-inset-lg)`;
const LINK_TEXT = 'text-body-sm text-pretty in-[.nav-link-list-primary]:text-label-md';

/** The heading row: plain, or with the rows' hover and focus ring when it links somewhere. */
const HEADING_ROW =
  'flex w-full rounded-(--aha-radius-md) px-(--aha-spacing-inset-sm) py-(--aha-spacing-inset-lg)';
const HEADING_ROW_LINK = `${HEADING_ROW} text-aha-text-default-secondary ${ROW_INTERACTION}`;

/**
 * Nav Link List, Global Nav Links variant. Wide: the Primary Link as a heading over its links and
 * View All, inside a Global Nav Mega Menu column. Compact: a row of the level 2 view that opens
 * this list's level 3 view; Global Navigation owns that state, the Back button and focus.
 *
 * The heading is the Primary Link: a link when it has a destination, text when it has none. It
 * shows on wide screens and as the title of the compact level 3 view, so the page it links to is
 * reachable at every size; the compact level 2 row only opens the level 3 view.
 */
export function NavLinkListGlobalNav({
  id,
  className = '',
  heading,
  links,
  viewAllLink,
  isEditing,
}: NavLinkListVariantProps) {
  const nav = useGlobalNavigation();
  // The level 3 view is keyed on the list, which needs an id even without a RenderingIdentifier.
  const fallbackId = useId();
  const listId = id ?? fallbackId;
  const contentId = useId();
  const headingId = useId();
  const isOpen = nav.level === 'list' && nav.listId === listId;

  const renderLinks = () =>
    links.map((navLink) => (
      <li key={navLink.id}>
        <NavLinkAnchor navLink={navLink} isEditing={isEditing} className={LINK_ROW}>
          <span className={LINK_TEXT}>{navLink.text || EMPTY_LINK_PLACEHOLDER}</span>
        </NavLinkAnchor>
      </li>
    ));

  // Nothing to open without a heading: the links sit directly in the level 2 view.
  if (!heading) {
    return (
      <ul id={id} className={`component m-0 flex list-none flex-col p-0 ${className}`}>
        {renderLinks()}
      </ul>
    );
  }

  return (
    // The key remounts the list when its level 3 view opens or closes, so the column's entrance
    // animation replays on the list as a whole instead of on its parts.
    <div
      key={isOpen ? 'level-3' : 'level-2'}
      id={id}
      data-nav-active={isOpen || undefined}
      className={`component flex flex-col ${className}`}
    >
      <button
        type="button"
        data-nav-trigger={`list:${listId}`}
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={() => nav.selectList(listId)}
        className={cn(
          ROW,
          'cursor-pointer items-center justify-between gap-(--aha-spacing-gap-md) py-(--aha-spacing-inset-lg) text-start lg:hidden',
          isOpen && 'hidden'
        )}
      >
        <span className="text-label-md">{heading.text}</span>
        <AhaIcon name="interface/arrows/chevron-right" size="md" aria-hidden className="shrink-0" />
      </button>
      <div
        id={contentId}
        className={cn(
          'flex-col max-lg:gap-(--aha-spacing-gap-md) lg:flex',
          isOpen ? 'max-lg:flex' : 'max-lg:hidden'
        )}
      >
        <GlobalNavigationBack target={`list:${listId}`} />
        <GlobalNavigationDivider className="lg:hidden" />
        <p id={headingId} className="m-0 text-aha-text-default-secondary">
          <NavLinkAnchor
            navLink={heading}
            isEditing={isEditing}
            // A heading with a destination is a row like the links below it; without one it is
            // text, with no hover.
            className={heading.link || isEditing ? HEADING_ROW_LINK : HEADING_ROW}
          >
            <span className="text-label-lg lg:text-label-md">
              {heading.text || EMPTY_LINK_PLACEHOLDER}
            </span>
          </NavLinkAnchor>
        </p>
        <ul
          aria-labelledby={headingId}
          className="m-0 flex list-none flex-col gap-(--aha-spacing-gap-xs) p-0 lg:gap-0"
        >
          {renderLinks()}
        </ul>
        {viewAllLink && (
          // The heading tells "View All" apart from the other lists' without changing its name.
          <NavLinkAnchor
            navLink={viewAllLink}
            isEditing={isEditing}
            aria-describedby={headingId}
            className={`${ROW} min-h-(--aha-size-md) items-center`}
          >
            <span className="text-label-md lg:text-label-xs">
              {viewAllLink.text || nav.labels.viewAll}
            </span>
          </NavLinkAnchor>
        )}
      </div>
    </div>
  );
}
