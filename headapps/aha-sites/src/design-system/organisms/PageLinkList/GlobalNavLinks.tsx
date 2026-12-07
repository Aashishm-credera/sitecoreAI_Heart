'use client';

import { useId } from 'react';
import { BaseActionLink } from '@/design-system/atoms/BaseActionLink';
import { AhaIcon } from '@/design-system/design/icons';
import { cn } from '@/design-system/lib/cn';
import {
  GlobalNavigationBack,
  GlobalNavigationDivider,
  ROW_INTERACTION,
  useGlobalNavigation,
} from '@/design-system/organisms/GlobalNavigation';
import type { PageLinkListVariantProps } from './page-link-list.props';

const ROW = `flex w-full rounded-(--aha-radius-md) px-(--aha-spacing-inset-sm) text-aha-text-default-secondary ${ROW_INTERACTION}`;

/**
 * Page Link List, Global Nav Links variant. Wide: a heading over its links inside a mega menu
 * column. Compact: a row of the level 2 view that opens this list's level 3 view. The Heading is
 * plain text, so it stays out of the tab order, as the Figma notes ask.
 */
export function GlobalNavLinks({
  id,
  className = '',
  heading,
  pageLinks,
  viewAllLink,
}: PageLinkListVariantProps) {
  const nav = useGlobalNavigation();
  // The level 3 view is keyed on the list, which needs an id even without a RenderingIdentifier.
  const fallbackId = useId();
  const listId = id ?? fallbackId;
  const contentId = useId();
  const headingId = useId();
  const isOpen = nav.level === 'list' && nav.listId === listId;

  // Nothing to open without a heading: the links sit in the level 2 view as level 2 rows.
  if (!heading) {
    return (
      <ul id={id} className={`m-0 flex list-none flex-col p-0 ${className}`}>
        {pageLinks.map(({ id: linkId, title, link }) => (
          <li key={linkId}>
            <BaseActionLink link={link} className={`${ROW} py-(--aha-spacing-inset-lg)`}>
              <span className="text-label-md">{title}</span>
            </BaseActionLink>
          </li>
        ))}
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
      className={`flex flex-col ${className}`}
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
        <span className="text-label-md">{heading}</span>
        <AhaIcon name="interface/arrows/chevron-right" size="md" aria-hidden className="shrink-0" />
      </button>
      <div
        id={contentId}
        className={cn(
          'flex-col max-lg:gap-(--aha-spacing-gap-md) lg:flex',
          isOpen ? 'max-lg:flex' : 'max-lg:hidden'
        )}
      >
        <GlobalNavigationBack target={`list:${listId}`} describedBy={headingId} />
        <GlobalNavigationDivider className="lg:hidden" />
        <p
          id={headingId}
          className="m-0 px-(--aha-spacing-inset-sm) py-(--aha-spacing-inset-lg) text-aha-text-default-secondary"
        >
          <span className="text-label-lg lg:text-label-md">{heading}</span>
        </p>
        <ul
          aria-labelledby={headingId}
          className="m-0 flex list-none flex-col gap-(--aha-spacing-gap-xs) p-0 lg:gap-0"
        >
          {pageLinks.map(({ id: linkId, title, link }) => (
            <li key={linkId}>
              <BaseActionLink link={link} className={`${ROW} py-(--aha-spacing-inset-md)`}>
                <span className="text-body-sm text-pretty">{title}</span>
              </BaseActionLink>
            </li>
          ))}
        </ul>
        {viewAllLink && (
          // The heading tells "View All" apart from the other lists' without changing its name.
          <BaseActionLink
            link={viewAllLink}
            aria-describedby={headingId}
            className={`${ROW} min-h-(--aha-size-md) items-center`}
          >
            <span className="text-label-md lg:text-label-xs">{nav.labels.viewAll}</span>
          </BaseActionLink>
        )}
      </div>
    </div>
  );
}
