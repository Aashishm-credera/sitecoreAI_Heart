/**
 * The Figma focus ring (2px offset, 2px surface, 2px focus colour), painted the way BaseButton
 * paints it. Explicit solid style overrides outline-none on shared accordion triggers.
 * Not for cn(): join it, so it cannot drop a typography utility beside it.
 */
export const FOCUS_RING =
  'focus-visible:shadow-[0_0_0_var(--aha-space-4)_var(--aha-surface-default-primary)] focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-(--aha-space-4) focus-visible:outline-(--aha-border-focus)';
