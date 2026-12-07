'use client';

import NextLink from 'next/link';
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { ActionLinkContext } from '@/design-system/atoms/BaseActionLink';
import { AhaIcon } from '@/design-system/design/icons';
import { AhaLogo } from '@/design-system/design/logos';
import { cn } from '@/design-system/lib/cn';
import { readLengthToken } from '@/design-system/lib/css-length';
import { PAGE_OVERLAY } from '@/design-system/lib/motion';
import {
  GlobalNavigationContext,
  type GlobalNavigationLevel,
  type GlobalNavigationState,
} from './global-navigation-context';
import { readEditingMenu, writeEditingMenu } from './global-navigation-editing';
import { INSET_FOCUS_RING, STAGGER } from './global-navigation-styles';
import type { GlobalNavigationLabels, GlobalNavigationProps } from './global-navigation.props';

/** The lg breakpoint: the mega menu above it, the drill-down drawer below. */
const WIDE_QUERY = '(width >= 64rem)';

const DEFAULT_LABELS: GlobalNavigationLabels = {
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  menuText: 'Menu',
  closeText: 'Close',
  back: 'Back',
  backLabel: 'Back',
  viewAll: 'View All',
  language: 'Language',
  newTab: 'opens in a new tab',
};

const CLOSED: GlobalNavigationState = {
  isOpen: false,
  menuId: null,
  listId: null,
  utilityId: null,
  direction: 'forward',
  isSwitching: false,
};

function levelOf({ menuId, listId, utilityId }: GlobalNavigationState): GlobalNavigationLevel {
  if (utilityId) return 'utility';
  if (listId) return 'list';
  return menuId ? 'menu' : 'menus';
}

const isWide = () => window.matchMedia(WIDE_QUERY).matches;
const triggerSelector = (target: string) => `[data-nav-trigger="${CSS.escape(target)}"]`;
const backSelector = (target: string) => `[data-nav-back="${CSS.escape(target)}"]`;

/**
 * The Global Header Navigation: a floating bar with a mega menu on wide screens and a drill-down
 * drawer on compact ones. One DOM serves both, so every link renders once and the tab order is
 * the same in Page Builder and on the site. Global Nav Mega Menus are children, their
 * nav-col1..4 placeholders are GlobalNavigationColumns, and the Nav Link Lists, Page Link Lists and
 * Cards authors place in those columns compose in as they are.
 */
export function GlobalNavigation({
  label,
  logo,
  labels: labelOverrides,
  topRight,
  utility,
  isEditing = false,
  currentPath,
  className,
  children,
  ...props
}: GlobalNavigationProps) {
  const drawerId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const pendingFocus = useRef<string | null>(null);
  const dockedFrom = useRef<number | null>(null);
  const [state, setState] = useState(CLOSED);
  const level = levelOf(state);
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };

  const subscribeToDocking = useCallback((onChange: () => void) => {
    let wasDocked = window.scrollY > 0;
    const onScroll = () => {
      const docked = window.scrollY > 0;
      if (docked === wasDocked) return;
      wasDocked = docked;
      // Measured before React moves the bar, so the move can animate from where it was.
      dockedFrom.current = navRef.current?.getBoundingClientRect().top ?? null;
      onChange();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  // Docks on the first pixel of scroll and only undocks back at the very top.
  const isDocked = useSyncExternalStore(
    subscribeToDocking,
    () => window.scrollY > 0,
    () => false
  );

  const closeNav = useCallback((restoreFocus: boolean) => {
    if (restoreFocus) {
      const nav = navRef.current;
      const opener = isWide()
        ? nav?.querySelector<HTMLElement>('[data-nav-trigger^="menu:"][aria-expanded="true"]')
        : nav?.querySelector<HTMLElement>('[data-nav-toggle]');
      opener?.focus({ preventScroll: true });
    }
    setState(CLOSED);
  }, []);

  const selectMenu = (id: string) => {
    if (isWide()) {
      setState(
        state.isOpen && state.menuId === id
          ? CLOSED
          : { ...CLOSED, isOpen: true, menuId: id, isSwitching: state.isOpen }
      );
      return;
    }
    pendingFocus.current = backSelector(`menu:${id}`);
    setState({ ...state, menuId: id, listId: null, direction: 'forward' });
  };

  const selectList = (id: string) => {
    pendingFocus.current = backSelector(`list:${id}`);
    setState({ ...state, listId: id, direction: 'forward' });
  };

  const selectUtility = (id: string) => {
    pendingFocus.current = backSelector(`utility:${id}`);
    setState({ ...state, utilityId: id, direction: 'forward' });
  };

  // The AC asks focus to land on the newly shown Back. Level 1 has none, so focus returns to the
  // item the user came back from.
  const back = () => {
    if (state.utilityId) {
      pendingFocus.current = triggerSelector(`utility:${state.utilityId}`);
      setState({ ...state, utilityId: null, direction: 'back' });
    } else if (state.listId && state.menuId) {
      pendingFocus.current = backSelector(`menu:${state.menuId}`);
      setState({ ...state, listId: null, direction: 'back' });
    } else if (state.menuId) {
      pendingFocus.current = triggerSelector(`menu:${state.menuId}`);
      setState({ ...state, menuId: null, direction: 'back' });
    }
  };

  useEffect(() => {
    const selector = pendingFocus.current;
    if (!selector) return;
    pendingFocus.current = null;
    rootRef.current?.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
  }, [state]);

  // Page Builder: reopen the menu the author had open before the canvas reloaded, if it is
  // still there. Declared before the effect that stores it, so the first render's closed state
  // does not overwrite it first.
  useEffect(() => {
    if (!isEditing) return;
    const menuId = readEditingMenu();
    if (!menuId || !rootRef.current?.querySelector(triggerSelector(`menu:${menuId}`))) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- storage is read after hydration
    setState({ ...CLOSED, isOpen: true, menuId });
  }, [isEditing]);

  useEffect(() => {
    if (isEditing) writeEditingMenu(state.isOpen ? state.menuId : null);
  }, [isEditing, state.isOpen, state.menuId]);

  // The two layouts keep different state (a drilled-down level means nothing on wide screens).
  useEffect(() => {
    const query = window.matchMedia(WIDE_QUERY);
    const reset = () => setState(CLOSED);
    query.addEventListener('change', reset);
    return () => query.removeEventListener('change', reset);
  }, []);

  useLayoutEffect(() => {
    const nav = navRef.current;
    const from = dockedFrom.current;
    dockedFrom.current = null;
    if (!nav || from === null) return;
    const offset = from - nav.getBoundingClientRect().top;
    if (!offset) return;
    // Transition C, read from the token so prefers-reduced-motion (0ms) applies here as well.
    const style = getComputedStyle(nav);
    // The token is authored as 450ms, but the site's CSS minifier rewrites it to .45s, so read
    // either unit.
    const duration = style.getPropertyValue('--aha-transition-surface-duration').trim();
    nav.animate([{ translate: `0 ${offset}px` }, { translate: '0 0' }], {
      duration: (Number.parseFloat(duration) || 0) * (duration.endsWith('ms') ? 1 : 1000),
      easing: style.getPropertyValue('--aha-transition-surface-easing').trim() || 'linear',
    });
  }, [isDocked]);

  // The bar floats over the page, docked or not, so a link the keyboard focuses could sit under
  // it (WCAG 2.4.11). Scroll padding on the page reserves the docked bar's height, gap above and
  // below included, and the browser scrolls whatever takes focus clear of it. The same height is
  // --global-navigation-reserve, so sticky page elements can stop below the docked bar.
  useLayoutEffect(() => {
    const nav = navRef.current;
    const card = cardRef.current;
    if (!nav || !card || isEditing) return;
    const root = document.documentElement;
    const reserve = () => {
      const gap = readLengthToken(nav, '--aha-spacing-inset-xl');
      const height = `${card.offsetHeight + 2 * gap}px`;
      root.style.scrollPaddingTop = height;
      root.style.setProperty('--global-navigation-reserve', height);
    };
    reserve();
    const observer = new ResizeObserver(reserve);
    observer.observe(card);
    return () => {
      observer.disconnect();
      root.style.scrollPaddingTop = '';
      root.style.removeProperty('--global-navigation-reserve');
    };
  }, [isEditing]);

  // The Utility Navigation is absolute, so it takes no room in the header and the bar's root sits
  // where the utility bar starts. Floating, the bar clears it: --global-navigation-offset is how
  // far the utility bar reaches below the root, 0 on a page without one. An Emergency Banner above
  // them is in the flow and moves both. The class on the root estimates a one-line utility bar
  // for the first paint; this keeps it exact when the bar wraps or changes.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const utility = root?.closest('header')?.querySelector('[data-utility-navigation]');
    if (!root || isEditing) return;
    const measure = () => {
      const reach = utility
        ? utility.getBoundingClientRect().bottom - root.getBoundingClientRect().top
        : 0;
      root.style.setProperty('--global-navigation-offset', `${Math.max(0, reach)}px`);
    };
    measure();
    if (!utility) return;
    const observer = new ResizeObserver(measure);
    observer.observe(utility);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--global-navigation-offset');
    };
  }, [isEditing]);

  // The compact drawer runs to the bottom of the viewport from wherever the bar sits.
  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!state.isOpen || !nav) return;
    nav.style.setProperty('--global-navigation-top', `${nav.getBoundingClientRect().top}px`);
  }, [state.isOpen]);

  // Wide: the height of the open mega menu, which the panels and the bar's surface both animate
  // to. Set before paint, so the transition starts from the height the drawer had: 0 when it
  // opens, the previous menu's when it switches. Past the viewport only the columns scroll; the
  // drawer link stays pinned below them.
  useLayoutEffect(() => {
    const nav = navRef.current;
    const card = cardRef.current;
    if (!nav || !card) return;
    const panel =
      state.isOpen && state.menuId && isWide()
        ? card.querySelector<HTMLElement>(`[data-nav-panel="${CSS.escape(state.menuId)}"]`)
        : null;
    const content = panel?.querySelector<HTMLElement>('[data-nav-panel-content]');
    const footer = panel?.querySelector<HTMLElement>('[data-nav-panel-footer]');
    const fit = () => {
      const bottomGap = readLengthToken(nav, '--aha-spacing-inset-xl');
      const room = window.innerHeight - card.getBoundingClientRect().bottom - bottomGap;
      const natural = (content?.offsetHeight ?? 0) + (footer?.offsetHeight ?? 0);
      nav.style.setProperty('--global-navigation-panel-height', `${Math.min(natural, room)}px`);
    };
    fit();
    if (!content) return;
    const observer = new ResizeObserver(fit);
    observer.observe(content);
    if (footer) observer.observe(footer);
    window.addEventListener('resize', fit);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, [state.isOpen, state.menuId]);

  useLayoutEffect(() => {
    const indicator = indicatorRef.current;
    const card = cardRef.current;
    if (!indicator || !card) return;
    const labelElement =
      state.isOpen && state.menuId
        ? card.querySelector(`${triggerSelector(`menu:${state.menuId}`)} [data-nav-label]`)
        : null;
    if (!labelElement) {
      delete indicator.dataset.visible;
      return;
    }
    const place = () => {
      const cardBox = card.getBoundingClientRect();
      const labelBox = labelElement.getBoundingClientRect();
      indicator.style.setProperty('--indicator-x', `${labelBox.left - cardBox.left}px`);
      indicator.style.setProperty('--indicator-width', `${labelBox.width}px`);
    };
    if (indicator.dataset.visible === undefined) {
      // Fades in under the link. Only moving between open menus slides it (Transition B).
      indicator.style.transitionProperty = 'opacity';
      place();
      void indicator.offsetWidth;
      indicator.style.transitionProperty = '';
      indicator.dataset.visible = '';
    } else {
      place();
    }
    const observer = new ResizeObserver(place);
    observer.observe(card);
    return () => observer.disconnect();
  }, [state.isOpen, state.menuId]);

  useEffect(() => {
    if (!state.isOpen || isEditing) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      closeNav(true);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && navRef.current?.contains(event.target)) return;
      closeNav(false);
    };
    // The skip link and the rest of the header (Emergency Banner, Utility Navigation) stay
    // reachable, so focus can land outside the open menu: tabbing out of it, or tabbing in from
    // the browser's address bar. Either way the menu closes, as a press outside does, and focus
    // stays where it landed rather than on content behind a blur.
    const onFocusIn = (event: FocusEvent) => {
      if (event.target instanceof Node && navRef.current?.contains(event.target)) return;
      closeNav(false);
    };

    // The page behind stays still and out of the tab order: what follows the page <header>, main
    // and footer in Layout.tsx. The skip link before the header and the utility navigation inside
    // it stay reachable.
    const root = document.documentElement;
    const { overflow, paddingRight } = root.style;
    const scrollbar = window.innerWidth - root.clientWidth;
    root.style.overflow = 'hidden';
    if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;
    const header = rootRef.current?.closest('header');
    const outside: Element[] = [];
    for (let element = header?.nextElementSibling; element; element = element.nextElementSibling) {
      if (!element.hasAttribute('inert')) outside.push(element);
    }
    outside.forEach((element) => element.setAttribute('inert', ''));

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('focusin', onFocusIn);
      outside.forEach((element) => element.removeAttribute('inert'));
      root.style.overflow = overflow;
      root.style.paddingRight = paddingRight;
    };
  }, [state.isOpen, isEditing, closeNav]);

  return (
    <GlobalNavigationContext
      value={{
        ...state,
        level,
        labels,
        isEditing,
        selectMenu,
        selectList,
        selectUtility,
        back,
      }}
    >
      <ActionLinkContext value={{ newTabLabel: labels.newTab, currentPath }}>
        <div
          {...props}
          ref={rootRef}
          className={cn(
            'relative',
            !isEditing && [
              'h-0',
              // A one-line Utility Navigation: its 24px controls and the bar's padding.
              'in-[header:has([data-utility-navigation])]:[--global-navigation-offset:calc(var(--aha-space-24)+2*var(--aha-spacing-inset-xs))]',
            ],
            className
          )}
        >
          <nav
            ref={navRef}
            aria-label={label}
            data-open={state.isOpen || undefined}
            data-level={level}
            data-direction={state.direction}
            className={cn(
              'group/nav inset-x-0 z-50 mx-auto w-[calc(100%-2*var(--aha-layout-container-page-margin-inline))] max-w-(--aha-layout-container-max-width)',
              isEditing
                ? 'relative'
                : isDocked
                  ? 'fixed top-(--aha-spacing-inset-xl)'
                  : 'absolute top-[calc(var(--global-navigation-offset,0px)+var(--aha-spacing-inset-xl))]'
            )}
          >
            <div
              ref={cardRef}
              className={cn(
                'relative isolate grid grid-cols-[auto_auto_minmax(0,1fr)_auto] grid-rows-[var(--aha-size-xl)_minmax(0,1fr)] rounded-(--aha-radius-xl)',
                // The one surface of bar and mega menu: it grows by the open menu's height on
                // Transition C, so its rounded corners and shadow follow the drawer as it folds.
                "before:absolute before:inset-x-0 before:top-0 before:-z-1 before:h-[calc(100%+var(--global-navigation-panel-height,0px))] before:rounded-[inherit] before:bg-aha-surface-default-primary before:shadow-aha-elevation-high-neutral before:transition-[height] before:duration-(--aha-transition-surface-duration) before:ease-(--aha-transition-surface-easing) before:content-['']",
                // Compact: the card grows into a drawer that runs to the bottom of the viewport.
                'max-lg:h-(--aha-size-xl) max-lg:transition-[height] max-lg:duration-(--aha-transition-surface-duration) max-lg:ease-(--aha-transition-surface-easing)',
                'max-lg:group-data-open/nav:h-[calc(100dvh-var(--global-navigation-top,0px)-var(--aha-spacing-inset-xl))]',
                'lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:grid-rows-[minmax(var(--aha-size-xl),auto)]'
              )}
            >
              <button
                type="button"
                data-nav-toggle=""
                aria-expanded={state.isOpen}
                aria-controls={drawerId}
                aria-label={state.isOpen ? labels.closeMenu : labels.openMenu}
                onClick={() =>
                  state.isOpen ? closeNav(false) : setState({ ...CLOSED, isOpen: true })
                }
                className={`col-start-1 row-start-1 flex cursor-pointer flex-col items-center justify-center gap-(--aha-spacing-gap-xs) self-stretch rounded-(--aha-radius-lg) px-(--aha-spacing-inset-lg) pt-(--aha-spacing-inset-sm) pb-(--aha-spacing-inset-md) text-aha-text-default-tertiary hover:text-aha-text-default-primary lg:hidden ${INSET_FOCUS_RING}`}
              >
                <AhaIcon
                  name={state.isOpen ? 'interface/general/x-close' : 'interface/general/menu-01'}
                  size="lg"
                  aria-hidden
                />
                <span className="text-label-xs">
                  {state.isOpen ? labels.closeText : labels.menuText}
                </span>
              </button>
              {state.isOpen && (
                <span
                  aria-hidden="true"
                  className="col-start-2 row-start-1 h-(--aha-size-2xs) w-px self-center bg-aha-border-default-tertiary lg:hidden"
                />
              )}
              <NextLink
                href={logo.href}
                aria-label={logo.label}
                className={`col-start-3 row-start-1 flex items-center self-stretch justify-self-start rounded-(--aha-radius-lg) px-(--aha-spacing-inset-md) lg:col-start-1 lg:px-(--aha-spacing-inset-xl) ${INSET_FOCUS_RING}`}
              >
                {logo.image ?? (
                  <AhaLogo
                    name="aha/wordmark"
                    size="sm"
                    alt=""
                    className="h-(--aha-size-md) w-auto"
                  />
                )}
              </NextLink>
              <div
                id={drawerId}
                className={cn(
                  'col-span-full row-start-2 flex min-h-0 flex-col',
                  // Levels slide in from the side, so for a moment they are wider than the drawer;
                  // clipped, that never shows as a horizontal scrollbar. Scroll padding keeps room
                  // for the focus ring of a row scrolled into view, which the drawer would clip.
                  'max-lg:invisible max-lg:gap-(--aha-spacing-gap-md) max-lg:scroll-py-(--aha-spacing-inset-lg) max-lg:overflow-x-hidden max-lg:overflow-y-auto max-lg:overscroll-contain max-lg:rounded-b-(--aha-radius-xl) max-lg:border-t max-lg:border-aha-border-default-tertiary max-lg:px-(--aha-spacing-inset-3xl) max-lg:py-(--aha-spacing-inset-xl)',
                  // Closing, the drawer fades out on Transition B while the card folds on C, as the
                  // mega menu does, so its top border never trails the folding edge. Opening, it is
                  // there at once for the levels' own entrance.
                  'max-lg:opacity-0 max-lg:[transition:visibility_var(--aha-transition-surface-duration),opacity_var(--aha-transition-component-duration)_var(--aha-transition-component-easing)]',
                  'max-lg:group-data-open/nav:visible max-lg:group-data-open/nav:opacity-100 max-lg:group-data-open/nav:transition-none',
                  'lg:col-span-1 lg:col-start-2 lg:row-start-1 lg:flex-row lg:self-stretch'
                )}
              >
                <ul
                  className={`m-0 flex list-none flex-col p-0 lg:flex-1 lg:flex-row lg:items-stretch ${STAGGER}`}
                >
                  {children}
                </ul>
                {utility}
              </div>
              {/* The nav-top-right placeholder renders once, after the drawer, so wide screens tab
                logo, level 1 links, Donate, Search as the AC asks. The grid still draws it top
                right on compact screens, where an open drawer is tabbed through before it. */}
              <div className="col-start-4 row-start-1 flex items-center self-stretch lg:col-start-3">
                <span
                  aria-hidden="true"
                  className="hidden h-(--aha-size-2xs) w-px bg-aha-border-default-tertiary lg:block"
                />
                <div className="flex items-center gap-(--aha-spacing-gap-sm) px-(--aha-spacing-inset-md)">
                  {topRight}
                </div>
              </div>
              <span
                ref={indicatorRef}
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 z-1 hidden h-0.5 w-(--indicator-width) translate-x-(--indicator-x) bg-aha-surface-brand-brand-1 forced-colors:bg-[Highlight] opacity-0 transition-[translate,width,opacity] duration-(--aha-transition-component-duration) ease-(--aha-transition-component-easing) data-visible:opacity-100 lg:block"
              />
            </div>
          </nav>
          {!isEditing && (
            <div
              aria-hidden="true"
              data-open={state.isOpen || undefined}
              className={PAGE_OVERLAY}
            />
          )}
        </div>
      </ActionLinkContext>
    </GlobalNavigationContext>
  );
}
