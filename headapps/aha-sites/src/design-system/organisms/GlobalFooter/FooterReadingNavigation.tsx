import type { FooterReadingNavigationProps } from './global-footer.props';

/**
 * The footer's navigation landmark. Tab moves through its links, buttons and accordion triggers
 * only (AC); headings and text stay out of the Tab order and screen readers read them as usual.
 */
export function FooterReadingNavigation({
  children,
  navigationLabel,
}: FooterReadingNavigationProps) {
  return (
    <nav
      aria-label={navigationLabel}
      // Every focused control gets the ring, authored Rich Text links included, except accordion
      // triggers: their item draws the Accordion's ring around the whole card, as in Figma.
      className="min-w-0 [&_:focus-visible:not([data-slot=accordion-trigger])]:relative [&_:focus-visible:not([data-slot=accordion-trigger])]:z-10 [&_:focus-visible:not([data-slot=accordion-trigger])]:shadow-[0_0_0_var(--aha-space-4)_var(--aha-surface-default-primary)] [&_:focus-visible:not([data-slot=accordion-trigger])]:outline-solid [&_:focus-visible:not([data-slot=accordion-trigger])]:outline-2 [&_:focus-visible:not([data-slot=accordion-trigger])]:outline-offset-(--aha-space-4) [&_:focus-visible:not([data-slot=accordion-trigger])]:outline-(--aha-border-focus) forced-colors:[&_:focus-visible:not([data-slot=accordion-trigger])]:outline-[Highlight]"
    >
      {children}
    </nav>
  );
}
