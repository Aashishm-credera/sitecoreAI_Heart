import type { ButtonVariant } from '@/design-system/atoms/BaseButton/button-variants';

/** V2 presentation scoped to this variant; shared legacy buttons keep their existing styles. */
export const heroButtonClasses = [
  'w-full min-w-0 max-w-full wrap-anywhere whitespace-normal md:w-auto',
  'min-h-(--ahav2-scale-44)! gap-ahav2-inline-xs! rounded-ahav2-md! px-ahav2-inset-md! py-ahav2-inset-sm! text-ahav2-label-lg!',
  'before:hidden! data-[icon-name]:after:size-(--ahav2-scale-20)!',
  'focus-visible:outline-(--color-ahav2-button-focus-ring)! focus-visible:outline-offset-(--ahav2-scale-4)!',
  'focus-visible:shadow-[0_0_0_var(--ahav2-scale-4)_var(--color-ahav2-button-focus-ring-gap)]!',
  'disabled:opacity-50 forced-colors:focus-visible:outline-[Highlight]!',
].join(' ');

const invertedClasses = [
  'bg-transparent! text-ahav2-button-inverted-text-default!',
  'hover:bg-ahav2-button-inverted-bg-hover! hover:text-ahav2-button-inverted-text-hover!',
  'active:bg-ahav2-button-inverted-bg-hover! active:text-ahav2-button-inverted-text-hover!',
].join(' ');

export const heroButtonVariantClasses: Record<ButtonVariant, string> = {
  primary: [
    'bg-ahav2-button-primary-bg-default! text-ahav2-button-primary-text-default!',
    'hover:bg-linear-to-tr! hover:from-ahav2-button-primary-bg-hover-start! hover:to-ahav2-button-primary-bg-hover-end!',
    'shadow-[inset_0_1px_0_var(--color-ahav2-button-primary-shadow-soft),inset_0_-1px_0_var(--color-ahav2-button-primary-shadow-strong)]!',
  ].join(' '),
  secondary: [
    'bg-linear-to-b! from-ahav2-button-secondary-bg-default-start! to-ahav2-button-secondary-bg-default-end! text-ahav2-button-secondary-text-default!',
    'hover:from-ahav2-button-secondary-bg-hover! hover:to-ahav2-button-secondary-bg-hover! hover:text-ahav2-button-secondary-text-hover!',
    'shadow-[inset_0_1px_0_var(--color-ahav2-button-secondary-shadow-highlight),inset_0_-1px_0_var(--color-ahav2-button-secondary-shadow-dark)]!',
  ].join(' '),
  // Text-only controls use the inverse V2 presentation over the photograph.
  tertiary: invertedClasses,
  link: `${invertedClasses} underline underline-offset-4`,
};
