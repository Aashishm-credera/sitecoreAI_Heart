import type { ComponentProps } from 'react';
import { AhaIcon } from '@/design-system/design/icons';
import { cn } from '@/design-system/lib/cn';
import { AccordionContent, AccordionItem, AccordionTrigger } from '@/design-system/ui/accordion';

const transitionClassName =
  'duration-(--aha-transition-control-duration) ease-(--aha-transition-control-easing)';

// Transition A: hovering or pressing anywhere on the trigger tints the whole item. Figma gives
// pressed and open-hover no fill of their own, so both keep the hover fill.
const itemClassName = cn(
  'relative min-h-(--aha-size-lg) scroll-mt-(--aha-spacing-inset-xl) rounded-(--aha-radius-lg)',
  'bg-(--aha-surface-default-primary) transition-colors',
  'not-last:border-b-0',
  // Default and keyboard-focused collapsed items keep a straight top divider.
  'before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-(--aha-border-default-secondary)',
  'data-open:before:hidden',
  'has-[[data-slot=accordion-trigger]:hover]:before:hidden',
  'has-[[data-slot=accordion-trigger]:active]:before:hidden',
  transitionClassName,
  'has-[[data-slot=accordion-trigger]:hover]:bg-(--aha-surface-default-primary-hover)',
  'has-[[data-slot=accordion-trigger]:active]:bg-(--aha-surface-default-primary-hover)',
  'data-open:bg-(--aha-surface-default-primary-hover)',
  // The Figma focus ring wraps the whole item and must layer above adjacent items.
  'has-[[data-slot=accordion-trigger]:focus-visible]:z-10',
  'has-[[data-slot=accordion-trigger]:focus-visible]:shadow-[0_0_0_var(--aha-space-4)_var(--aha-surface-default-primary)]',
  'has-[[data-slot=accordion-trigger]:focus-visible]:outline-solid',
  'has-[[data-slot=accordion-trigger]:focus-visible]:outline-2',
  'has-[[data-slot=accordion-trigger]:focus-visible]:outline-offset-(--aha-space-4)',
  'has-[[data-slot=accordion-trigger]:focus-visible]:outline-(--aha-border-focus)',
  'forced-colors:has-[[data-slot=accordion-trigger]:focus-visible]:outline-2',
  'forced-colors:has-[[data-slot=accordion-trigger]:focus-visible]:outline-solid',
  'forced-colors:has-[[data-slot=accordion-trigger]:focus-visible]:outline-offset-(--aha-space-2)',
  'forced-colors:has-[[data-slot=accordion-trigger]:focus-visible]:outline-[Highlight]'
);

const triggerClassName = cn(
  'w-full cursor-pointer gap-(--aha-spacing-gap-md) rounded-(--aha-radius-lg) border-0 bg-transparent',
  'px-(--aha-spacing-inset-md) py-(--aha-spacing-inset-lg) text-(--aha-text-default-tertiary)',
  'aria-expanded:pb-0 aria-expanded:text-(--aha-text-default-primary) transition-[padding,color]',
  transitionClassName
);

/**
 * The accordion's card look, shared by every accordion in the design system: item fills,
 * dividers and the focus ring that wraps the whole item.
 * Callers own the open state and the panel, so each keeps its own behaviour.
 */
export function AccordionCardItem({ className, ...props }: ComponentProps<typeof AccordionItem>) {
  return <AccordionItem {...props} className={cn(itemClassName, className)} />;
}

/** The trigger row: the label, then the plus or minus icon. */
export function AccordionCardTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof AccordionTrigger>) {
  return (
    <AccordionTrigger {...props} className={cn(triggerClassName, className)}>
      <span className="min-w-0 flex-1 text-heading-xs wrap-anywhere text-pretty">{children}</span>
      {/* One label line tall, so the icon centres on the first line when it wraps. */}
      <span className="flex h-[1lh] shrink-0 items-center text-heading-xs text-(--aha-foreground-default-tertiary) group-aria-expanded/accordion-trigger:text-(--aha-foreground-default-secondary)">
        <AhaIcon
          name="interface/general/plus"
          size="md"
          aria-hidden="true"
          className="group-aria-expanded/accordion-trigger:hidden"
        />
        <AhaIcon
          name="interface/general/minus"
          size="md"
          aria-hidden="true"
          className="hidden group-aria-expanded/accordion-trigger:inline-flex"
        />
      </span>
    </AccordionTrigger>
  );
}

/** The panel: it folds open and closed on the control timing, like the item's fill. */
export function AccordionCardContent({
  className,
  ...props
}: ComponentProps<typeof AccordionContent>) {
  return (
    <AccordionContent
      {...props}
      className={cn('transition-[height]', transitionClassName, className)}
    />
  );
}
