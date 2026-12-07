import { cva } from 'class-variance-authority';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'link';

export const BUTTON_VARIANTS = ['primary', 'secondary', 'tertiary', 'link'] as const;

export function isButtonVariant(value: string): value is ButtonVariant {
  return BUTTON_VARIANTS.some((variant) => variant === value);
}

/*
 * Everything is painted on the anchor itself, and the visible label is its only child. Page
 * builder replaces a Link field's children with the new text when an author edits it, so a child
 * element (a surface, an icon, a spinner) would vanish mid-edit. Instead:
 *
 * - ::before is the gradient surface of primary and secondary, and the spinner while loading.
 * - ::after is the icon, drawn from --button-icon-image, which Button sets on the anchor.
 * - data-icon-name and data-icon-color-mode on the anchor turn the icon on and pick a mask
 *   (monochrome, takes the text colour) or a background (multicolor, keeps its own colours).
 *
 * Every class is written out in full, because Tailwind only generates classes it can read in the
 * source. Not run through cn(): tailwind-merge reads `text-label-md` (typography) and
 * `text-(--colour)` as the same utility and drops one. The anchor has no :disabled, so the disabled
 * treatment keys off aria-disabled.
 */
const BASE = [
  'group/button relative isolate inline-flex max-w-full items-center justify-center cursor-pointer no-underline whitespace-normal text-center select-none forced-colors:border',
  // Motion tokens, which already drop to 0ms and linear under prefers-reduced-motion.
  'transition-colors duration-(--aha-transition-control-duration) ease-(--aha-transition-control-easing) motion-reduce:!transition-none',
  'focus-visible:shadow-[0_0_0_var(--aha-space-4)_var(--aha-surface-default-primary)] focus-visible:outline-2 focus-visible:outline-offset-(--aha-space-4) focus-visible:outline-(--aha-border-focus)',
  'aria-disabled:pointer-events-none aria-disabled:cursor-not-allowed aria-disabled:text-(--aha-foreground-default-disabled)',
  // Icon. ::after follows the text, so row-reverse puts it on the left unless button-icon-right.
  "[&[data-icon-name]:not(.button-icon-right)]:flex-row-reverse data-[icon-name]:after:inline-block data-[icon-name]:after:shrink-0 data-[icon-name]:after:content-['']",
  // High-contrast modes repaint the masked background in the page colour, hiding the icon, so
  // there it takes the system text colour instead.
  'data-[icon-color-mode=monochrome]:after:bg-current forced-colors:data-[icon-color-mode=monochrome]:after:bg-[CanvasText] forced-colors:data-[icon-color-mode=monochrome]:after:forced-color-adjust-none data-[icon-color-mode=monochrome]:after:mask-(--button-icon-image) data-[icon-color-mode=monochrome]:after:mask-center data-[icon-color-mode=monochrome]:after:mask-no-repeat data-[icon-color-mode=monochrome]:after:mask-contain',
  'data-[icon-color-mode=multicolor]:after:bg-(image:--button-icon-image) data-[icon-color-mode=multicolor]:after:bg-center data-[icon-color-mode=multicolor]:after:bg-no-repeat data-[icon-color-mode=multicolor]:after:bg-contain',
  // Loading. The label and icon go transparent and ::before becomes the spinner ring.
  "aria-busy:pointer-events-none aria-busy:!text-transparent aria-busy:after:opacity-0 aria-busy:before:!block aria-busy:before:absolute aria-busy:before:inset-0 aria-busy:before:z-1 aria-busy:before:m-auto aria-busy:before:size-(--aha-space-16) aria-busy:before:scale-100 aria-busy:before:animate-spin motion-reduce:before:animate-none aria-busy:before:rounded-full aria-busy:before:border-(length:--aha-space-2) aria-busy:before:bg-none aria-busy:before:shadow-none aria-busy:before:content-['']",
].join(' ');

/**
 * Primary and secondary paint their gradient and elevation on ::before, because Figma grows the
 * surface by the transform token on hover/press while the label and icon stay put.
 */
const SOLID = [
  "before:absolute before:inset-0 before:-z-1 before:rounded-[inherit] before:content-[''] before:transition-[transform,box-shadow,background-size] before:duration-(--aha-transition-control-duration) before:ease-(--aha-transition-control-easing) motion-reduce:before:!transition-none",
  'hover:before:scale-[var(--aha-transform-hover-scale)] active:before:scale-[var(--aha-transform-hover-scale)] motion-reduce:hover:before:scale-100 motion-reduce:active:before:scale-100 aria-disabled:before:hidden',
  'min-h-(--aha-buttons-height-md) rounded-(--aha-radius-lg) px-(--aha-buttons-padding-x-md) py-(--aha-buttons-padding-y-md) gap-(--aha-spacing-gap-sm) text-label-md',
  'aria-disabled:bg-(--aha-surface-default-disabled) data-[icon-name]:after:size-(--aha-space-20)',
].join(' ');

const NEUTRAL_SPINNER =
  'aria-busy:before:border-(--aha-color-neutral-400)/30 aria-busy:before:border-t-(--aha-color-neutral-400)';

export const buttonVariants = cva(BASE, {
  variants: {
    variant: {
      primary: [
        SOLID,
        'text-(--aha-text-inverse-primary)',
        'before:[background-image:linear-gradient(13deg,var(--aha-color-brand-primary-900),var(--aha-surface-brand-brand-1-hover)_34%,var(--aha-color-brand-primary-400)_75%,var(--aha-color-brand-highlight-500)),linear-gradient(13deg,var(--aha-color-brand-primary-450),var(--aha-surface-brand-brand-1))] before:[background-size:0%_100%,100%_100%]',
        'hover:before:[background-size:100%_100%,100%_100%] active:before:[background-size:100%_100%,100%_100%] hover:before:shadow-aha-elevation-low-brand-hover active:before:shadow-aha-elevation-low-brand-hover',
        // While loading, ::before is the spinner, so the brand surface moves onto the anchor.
        'aria-busy:bg-linear-[13deg,var(--aha-color-brand-primary-450),var(--aha-surface-brand-brand-1)] aria-busy:shadow-aha-elevation-low-brand',
        'aria-busy:before:border-(--aha-text-inverse-primary)/30 aria-busy:before:border-t-(--aha-text-inverse-primary)',
      ].join(' '),
      secondary: [
        SOLID,
        'text-(--aha-text-default-secondary) hover:text-(--aha-text-default-secondary-hover) active:text-(--aha-text-default-secondary-hover)',
        'before:rounded-(--aha-radius-md) before:[background-image:linear-gradient(var(--aha-surface-default-secondary),var(--aha-surface-default-secondary-hover)),linear-gradient(var(--aha-surface-default-primary),var(--aha-surface-default-secondary))] before:[background-size:0%_100%,100%_100%] before:shadow-aha-elevation-low-neutral',
        'hover:before:[background-size:100%_100%,100%_100%] active:before:[background-size:100%_100%,100%_100%] hover:before:shadow-aha-elevation-low-neutral-hover active:before:shadow-aha-elevation-low-neutral-hover',
        'motion-reduce:hover:text-(--aha-text-default-secondary) motion-reduce:active:text-(--aha-text-default-secondary)',
        'aria-[current=page]:text-(--aha-text-inverse-primary) aria-[current=page]:before:bg-linear-[13deg,var(--aha-color-brand-primary-450),var(--aha-surface-brand-brand-1)] aria-[current=page]:before:shadow-aha-elevation-low-brand',
        `aria-busy:bg-(--aha-surface-default-disabled) ${NEUTRAL_SPINNER}`,
      ].join(' '),
      tertiary: [
        'min-h-(--aha-buttons-height-md) rounded-(--aha-radius-10) bg-transparent px-(--aha-buttons-padding-x-flush) py-(--aha-buttons-padding-y-md) gap-(--aha-spacing-gap-sm) text-label-sm',
        'text-(--aha-text-default-tertiary) hover:text-(--aha-text-default-secondary-hover) active:text-(--aha-text-default-secondary-hover) focus-visible:bg-(--aha-surface-default-primary) aria-disabled:bg-transparent',
        `data-[icon-name]:after:size-(--aha-space-20) ${NEUTRAL_SPINNER}`,
      ].join(' '),
      link: [
        'min-h-(--aha-buttons-height-sm) rounded-(--aha-radius-10) bg-transparent px-(--aha-buttons-padding-x-flush) py-(--aha-buttons-padding-y-sm) gap-(--aha-spacing-gap-sm) text-label-xs',
        'text-(--aha-text-default-secondary) hover:text-(--aha-surface-brand-brand-1-secondary-hover) active:text-(--aha-surface-brand-brand-1-secondary-hover) aria-disabled:bg-transparent',
        `data-[icon-name]:after:size-(--aha-icon-size-sm) ${NEUTRAL_SPINNER}`,
      ].join(' '),
    },
  },
  defaultVariants: { variant: 'primary' },
});
