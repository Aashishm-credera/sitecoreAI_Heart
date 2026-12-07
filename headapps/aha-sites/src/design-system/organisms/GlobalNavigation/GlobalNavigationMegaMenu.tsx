'use client';

import { useId } from 'react';
import { BaseActionLink } from '@/design-system/atoms/BaseActionLink';
import { AhaIcon } from '@/design-system/design/icons';
import { cn } from '@/design-system/lib/cn';
import { FOCUS_RING } from '@/design-system/lib/focus-ring';
import { useGlobalNavigation } from './global-navigation-context';
import {
  INSET_FOCUS_RING,
  INSET_FOCUS_RING_WIDE,
  LEVEL_ENTER,
  MEGA_MENU_RIGHT_ALIGNED_CLASS,
  ROW_INTERACTION,
  STAGGER,
} from './global-navigation-styles';
import { GlobalNavigationBack, GlobalNavigationDivider } from './GlobalNavigationParts';
import type { GlobalNavigationMegaMenuProps } from './global-navigation.props';

/**
 * Global Nav Mega Menu: a level 1 link and its drawer. Wide: a disclosure button over a mega menu
 * that hangs below the bar. Compact: a row that drills into its level 2 view. The panel follows
 * its button in the DOM, so keyboard focus runs through the open menu and on to the next level 1
 * link, as the Figma notes ask.
 */
export function GlobalNavigationMegaMenu({
  id,
  menuLinkTitle,
  menuCta,
  isRightAligned = false,
  className,
  children,
}: GlobalNavigationMegaMenuProps) {
  const nav = useGlobalNavigation();
  const panelId = useId();
  const titleId = useId();
  const isActive = nav.menuId === id;
  const isExpanded = nav.isOpen && isActive;
  const isCompactView = isActive && (nav.level === 'menu' || nav.level === 'list');

  return (
    // Right alignment is drawn from the class, not the prop: Page Builder applies a style by
    // swapping the class on this element without re-rendering. The literal class in the
    // variants below must match MEGA_MENU_RIGHT_ALIGNED_CLASS. Only the first right-aligned menu
    // pushes away from the others, so several of them group together at the end of the bar
    // instead of sharing out the free space.
    <li
      className={cn(
        'm-0 flex max-lg:flex-col lg:[&.nav-menu-right-aligned]:ms-auto lg:[.nav-menu-right-aligned~&.nav-menu-right-aligned]:ms-0',
        isRightAligned && MEGA_MENU_RIGHT_ALIGNED_CLASS,
        className
      )}
    >
      <button
        type="button"
        data-nav-trigger={`menu:${id}`}
        aria-expanded={isExpanded}
        aria-controls={panelId}
        onClick={() => nav.selectMenu(id)}
        className={cn(
          'flex w-full cursor-pointer items-center justify-between gap-(--aha-spacing-gap-md) rounded-(--aha-radius-lg) px-(--aha-spacing-inset-sm) py-(--aha-spacing-inset-xl) text-start',
          'text-aha-text-default-tertiary transition-colors duration-(--aha-transition-control-duration) ease-(--aha-transition-control-easing) hover:text-aha-text-default-primary focus-visible:text-aha-text-default-secondary aria-expanded:text-aha-text-brand-brand-1-primary',
          'lg:w-auto lg:justify-center lg:self-stretch lg:text-center',
          'lg:px-(--aha-spacing-inset-lg)',
          'lg:in-[.nav-menu-right-aligned]:px-(--aha-spacing-inset-xl) lg:in-[.nav-menu-right-aligned]:py-(--aha-spacing-inset-md)',
          nav.level !== 'menus' && 'max-lg:hidden',
          LEVEL_ENTER,
          // Compact rows touch, so the focused one is lifted over its neighbours' hover.
          'max-lg:focus-visible:z-10',
          FOCUS_RING,
          // In the bar the link fills the bar's height, so its ring is drawn inside it.
          INSET_FOCUS_RING_WIDE
        )}
      >
        <span
          data-nav-label=""
          className="text-label-md lg:in-[.nav-menu-right-aligned]:max-w-(--aha-size-3xl) lg:in-[.nav-menu-right-aligned]:text-label-sm"
        >
          {menuLinkTitle}
        </span>
        <AhaIcon
          name="interface/arrows/chevron-right"
          size="md"
          aria-hidden
          className="shrink-0 lg:hidden"
        />
      </button>
      <div
        id={panelId}
        data-nav-panel={id}
        data-open={isExpanded || undefined}
        data-level={isCompactView ? nav.level : undefined}
        className={cn(
          'group/panel flex-col',
          isCompactView ? 'max-lg:flex' : 'max-lg:hidden',
          // Wide: no surface of its own. It is a window, as tall as GlobalNavigation's
          // --global-navigation-panel-height, onto the bar's surface, which grows by the same
          // height on the same transition. One surface, so the rounded corners travel with the
          // bottom edge and the content is clipped by that same edge.
          'lg:absolute lg:inset-x-0 lg:top-full lg:h-(--global-navigation-panel-height) lg:overflow-hidden lg:rounded-b-(--aha-radius-xl)',
          'lg:duration-(--aha-transition-surface-duration) lg:ease-(--aha-transition-surface-easing)',
          // Every panel shares the height, so the next menu opens at the height the last one
          // had and the drawer morphs between them. Only a closing menu stays visible until it
          // has folded away.
          nav.isSwitching ? 'lg:transition-[height]' : 'lg:transition-[height,visibility]',
          isExpanded ? 'lg:visible' : 'lg:invisible'
        )}
      >
        <div
          className={cn(
            'flex flex-col lg:h-full',
            // Closing, the content fades out on Transition B as the drawer starts to fold, as in
            // the Figma prototype, so the last few pixels of the fold are bare surface and not
            // a sliver of the menu's top edge. Opening, it is there at once for the columns'
            // own entrance.
            isExpanded
              ? 'lg:opacity-100'
              : 'lg:opacity-0 lg:transition-opacity lg:duration-(--aha-transition-component-duration) lg:ease-(--aha-transition-component-easing)'
          )}
        >
          {/* Wide: only the columns scroll, so the drawer link below stays in view however short
              the viewport. Scroll padding: a scroll container clips whatever crosses its edge,
              focus rings included, so an item scrolled into view keeps room for its ring. */}
          <div className="lg:min-h-0 lg:flex-1 lg:scroll-py-(--aha-spacing-inset-lg) lg:overflow-y-auto lg:overscroll-contain">
            {/* Measured by GlobalNavigation, with the drawer link, for the height. */}
            <div
              data-nav-panel-content=""
              className="flex flex-col max-lg:gap-(--aha-spacing-gap-md)"
            >
              <div
                className={cn(
                  'flex flex-col gap-(--aha-spacing-gap-md) lg:hidden',
                  nav.level === 'list' && 'hidden',
                  LEVEL_ENTER
                )}
              >
                <GlobalNavigationBack target={`menu:${id}`} describedBy={titleId} />
                <GlobalNavigationDivider />
                {menuCta ? (
                  <BaseActionLink
                    link={menuCta}
                    className={`flex min-h-(--aha-size-md) items-center rounded-(--aha-radius-md) px-(--aha-spacing-inset-sm) text-aha-text-default-secondary ${ROW_INTERACTION}`}
                  >
                    <span id={titleId} className="text-label-lg">
                      {menuLinkTitle}
                    </span>
                  </BaseActionLink>
                ) : (
                  <p
                    id={titleId}
                    className="m-0 px-(--aha-spacing-inset-sm) text-label-lg text-aha-text-default-secondary"
                  >
                    {menuLinkTitle}
                  </p>
                )}
              </div>
              <div
                className={`flex flex-col max-lg:gap-(--aha-spacing-gap-xs) lg:grid lg:grid-cols-4 lg:gap-(--aha-components-mega-menu-grid-gutter) lg:border-t lg:border-aha-border-default-tertiary lg:px-(--aha-spacing-inset-7xl) lg:pt-(--aha-spacing-inset-xl) lg:pb-(--aha-spacing-inset-5xl) ${STAGGER}`}
              >
                {children}
              </div>
            </div>
          </div>
          {menuCta && (
            // Figma's Drawer Link: the whole bar is the link, darkening on hover (Transition A).
            // It spans the card's width and bottom, so its ring is drawn inside it.
            <BaseActionLink
              link={menuCta}
              data-nav-panel-footer=""
              className={`hidden shrink-0 items-center justify-center gap-(--aha-spacing-gap-xs) rounded-b-(--aha-radius-xl) bg-aha-surface-default-secondary px-(--aha-spacing-inset-7xl) pt-(--aha-spacing-inset-xl) pb-(--aha-spacing-inset-2xl) text-aha-text-default-secondary transition-colors duration-(--aha-transition-control-duration) ease-(--aha-transition-control-easing) hover:bg-aha-surface-default-secondary-hover lg:flex ${INSET_FOCUS_RING}`}
            >
              <span className="text-label-md">{menuCta.text}</span>
              <AhaIcon name="interface/arrows/chevron-right" size="md" aria-hidden />
            </BaseActionLink>
          )}
        </div>
      </div>
    </li>
  );
}
