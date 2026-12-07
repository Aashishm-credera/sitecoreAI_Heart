/*
 * Motion shared by the header's dropdowns and menus, so the Link Dropdown, the Language Switcher,
 * the Domain Dropdown and the two navigation overlays open and close the same way.
 */

/**
 * Transition A on a Base UI popup: it fades, scales from its trigger and drops in by the enter
 * translate, and leaves the same way. Reduced motion keeps it to the instant change.
 */
export const POPUP_MOTION = [
  'origin-(--transform-origin)',
  'transition-[opacity,scale,translate] duration-(--aha-transition-control-duration) ease-(--aha-transition-control-easing)',
  'motion-safe:data-starting-style:opacity-0 motion-safe:data-ending-style:opacity-0',
  'motion-safe:data-starting-style:scale-[0.98] motion-safe:data-ending-style:scale-[0.98]',
  'motion-safe:data-[side=bottom]:data-starting-style:translate-y-[calc(-1px*var(--aha-transform-enter-translate-y-from))]',
  'motion-safe:data-[side=bottom]:data-ending-style:translate-y-[calc(-1px*var(--aha-transform-enter-translate-y-from))]',
  'motion-safe:data-[side=top]:data-starting-style:translate-y-[calc(var(--aha-transform-enter-translate-y-from)*1px)]',
  'motion-safe:data-[side=top]:data-ending-style:translate-y-[calc(var(--aha-transform-enter-translate-y-from)*1px)]',
].join(' ');

/**
 * The blurred page behind an open navigation menu or dropdown, faded in and out on Transition C.
 * Render it while its menus can open and set `data-open` when one is. Figma: 10% black, blur 10.
 * The nearest blur token is sm (8), halved because Figma's radius is twice CSS blur(), as in
 * BaseImage.
 */
export const PAGE_OVERLAY =
  'invisible fixed inset-0 z-45 bg-aha-surface-default-transparent opacity-0 transition-[opacity,backdrop-filter,visibility] duration-(--aha-transition-surface-duration) ease-(--aha-transition-surface-easing) data-open:visible data-open:opacity-100 data-open:backdrop-blur-[calc(var(--aha-backdrop-blurs-backdrop-blur-sm-0-blur)/2)]';
