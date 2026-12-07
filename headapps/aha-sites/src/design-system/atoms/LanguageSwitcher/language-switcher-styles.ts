import { FOCUS_RING } from '@/design-system/lib/focus-ring';

// Join class strings: cn() can discard typography utilities beside text colour utilities.
export const CONTROL = `inline-flex min-w-0 max-w-full cursor-pointer items-center justify-center gap-(--aha-spacing-gap-xs) rounded-(--aha-radius-md) px-(--aha-spacing-inset-sm) py-(--aha-spacing-inset-xs) text-label-xs text-aha-text-inverse-primary whitespace-normal wrap-anywhere transition-colors duration-(--aha-transition-control-duration) ease-(--aha-transition-control-easing) hover:bg-aha-surface-default-transparent-hover active:bg-aha-surface-default-transparent-hover data-popup-open:bg-aha-surface-default-transparent-hover aria-[current=page]:bg-aha-surface-default-transparent-hover motion-reduce:transition-none ${FOCUS_RING}`;

// The shared LinkDropdown supplies the surface, elevation and item states.
export const PANEL =
  'w-(--aha-layout-width-320) min-w-0 max-h-(--available-height) overflow-y-auto overscroll-contain [&_.link-dropdown-list]:min-w-0 [&_.link-dropdown-item]:min-w-0 [&_.link-dropdown-item]:whitespace-normal [&_.link-dropdown-item-content]:wrap-anywhere';
