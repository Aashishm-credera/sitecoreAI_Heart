import { FOCUS_RING } from '@/design-system/lib/focus-ring';

/**
 * The Figma ring is drawn 6px outside its element. A control flush against the card's edge has
 * no room for that: the bar's controls fill its height (Figma's links group clips them), and the
 * mega menu's drawer link spans its width and bottom. Outside, the ring would stick out of the
 * card or be clipped by it, so those draw it inset: the same 2px of focus colour, with a 2px band
 * of the control's own surface around it.
 */
export const INSET_FOCUS_RING =
  'focus-visible:outline-2 focus-visible:-outline-offset-(--aha-space-4) focus-visible:outline-(--aha-border-focus)';

/** For a control that sits in the bar only on wide screens: the level 1 links. */
export const INSET_FOCUS_RING_WIDE =
  'lg:focus-visible:shadow-none lg:focus-visible:-outline-offset-(--aha-space-4)';

/**
 * A menu row: hover colour change on Transition A, and the Figma ring outside it. Rows sit flush
 * against each other, so a focused row is lifted over its neighbours, as Link Dropdown items are;
 * otherwise a hovered neighbour paints over the ring.
 */
export const ROW_INTERACTION = `transition-colors duration-(--aha-transition-control-duration) ease-(--aha-transition-control-easing) hover:bg-aha-surface-default-primary-hover hover:text-aha-text-default-primary focus-visible:relative focus-visible:z-10 ${FOCUS_RING}`;

/*
 * Entrance animations take their timing from tw-animate's own variables, never from duration-*
 * or ease-*. Those set transition-duration too, which on an element without a transition-property
 * means "transition everything", the inherited visibility included: a menu being hidden would
 * stay painted under the next one. tw-animate registers its variables with `inherits: false`, so
 * each is set on the element that animates.
 */
const ENTER_TIMING =
  '[--tw-animation-duration:var(--aha-transition-component-duration)] [--tw-ease:var(--aha-transition-component-easing)]';

/**
 * Staggers the entrance of a list's items, as in the Figma prototypes. The delay goes on each
 * item and each item's children: a mega menu column animates itself, the blocks inside it
 * animate on compact screens, and so do the buttons inside the level 1 list items.
 */
export const STAGGER =
  '[:is(&>:nth-child(2),&>:nth-child(2)>*)]:[--tw-animation-delay:60ms] [:is(&>:nth-child(3),&>:nth-child(3)>*)]:[--tw-animation-delay:120ms] [:is(&>:nth-child(4),&>:nth-child(4)>*)]:[--tw-animation-delay:180ms] [:is(&>:nth-child(5),&>:nth-child(5)>*)]:[--tw-animation-delay:240ms] [:is(&>:nth-child(n+6),&>:nth-child(n+6)>*)]:[--tw-animation-delay:300ms]';

/**
 * A compact level slides in from the right going deeper and from the left coming back, on
 * Transition B. The animation restarts whenever an element goes from `display: none` to shown,
 * and on the first open of the drawer.
 */
export const LEVEL_ENTER = `max-lg:group-data-open/nav:animate-in max-lg:fade-in max-lg:fill-mode-backwards max-lg:slide-in-from-right-8 max-lg:group-data-[direction=back]/nav:slide-in-from-left-8 ${ENTER_TIMING} motion-reduce:animate-none`;

/** The same entrance for every block a GlobalNavigationColumn holds, compact screens only. */
export const BLOCK_ENTER =
  'max-lg:*:group-data-open/nav:animate-in max-lg:*:fade-in max-lg:*:fill-mode-backwards max-lg:*:slide-in-from-right-8 max-lg:*:group-data-[direction=back]/nav:slide-in-from-left-8 *:[--tw-animation-duration:var(--aha-transition-component-duration)] *:[--tw-ease:var(--aha-transition-component-easing)] motion-reduce:*:animate-none';

/** A mega menu column drops in by 12px as its menu opens or takes over (Figma prototype). */
export const COLUMN_ENTER = `lg:group-data-open/panel:animate-in lg:fade-in lg:fill-mode-backwards lg:slide-in-from-top-3 ${ENTER_TIMING} motion-reduce:animate-none`;

/**
 * Marks a right-aligned Global Nav Mega Menu. The Mega Menu Alignment style's Right option
 * (Presentation/Styles) uses it as its Value, so it arrives in the rendering's styles.
 */
export const MEGA_MENU_RIGHT_ALIGNED_CLASS = 'nav-menu-right-aligned';
