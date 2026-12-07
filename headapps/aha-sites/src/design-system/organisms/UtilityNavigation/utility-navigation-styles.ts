import { FOCUS_RING } from '@/design-system/lib/focus-ring';

// Join class strings: cn() can discard typography utilities beside text colour utilities.
// min-h: a text-only control (Learn CPR) is as tall as those with an icon, a 24px target (WCAG 2.5.8).
export const CONTROL = `inline-flex min-h-(--aha-space-24) min-w-0 max-w-full cursor-pointer items-center justify-center gap-(--aha-spacing-gap-xs) rounded-(--aha-radius-md) px-(--aha-spacing-inset-sm) py-(--aha-spacing-inset-xs) text-label-xs text-aha-text-inverse-primary whitespace-normal wrap-anywhere transition-colors duration-(--aha-transition-control-duration) ease-(--aha-transition-control-easing) hover:bg-aha-surface-default-transparent-hover active:bg-aha-surface-default-transparent-hover data-popup-open:bg-aha-surface-default-transparent-hover aria-[current=page]:bg-aha-surface-default-transparent-hover motion-reduce:transition-none ${FOCUS_RING}`;

/** Compact screens use a transparent tertiary treatment; wide screens keep the secondary surface. */
export const EMERGENCY_CONTROL =
  'button-icon-right min-w-0 min-h-(--aha-space-24)! h-auto px-(--aha-spacing-inset-sm)! py-(--aha-spacing-inset-xs)! text-label-xs! after:size-(--aha-icon-size-sm)! wrap-anywhere max-lg:before:hidden! max-lg:bg-transparent! max-lg:text-aha-text-inverse-primary! lg:text-aha-text-brand-brand-1-primary! lg:hover:not-aria-[current=page]:text-aha-text-brand-brand-1-secondary! aria-[current=page]:text-aha-text-inverse-primary!';

/**
 * Page Builder draws an empty placeholder as a tall box, which stretches the bar. In editing, the
 * empty placeholder fits the bar instead: one control high and wide enough to aim at.
 */
export const EDITING_SLOT =
  '[&_.sc-jss-empty-placeholder]:min-h-0! [&_.sc-jss-empty-placeholder]:h-(--aha-space-40)! [&_.sc-jss-empty-placeholder]:w-(--aha-space-160)!';
