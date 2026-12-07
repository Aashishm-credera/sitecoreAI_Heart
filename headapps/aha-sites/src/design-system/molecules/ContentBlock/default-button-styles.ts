import type { ButtonVariant } from '@/design-system/atoms/BaseButton/button-variants';
import { heroButtonClasses, heroButtonVariantClasses } from './hero-image-banner-button-styles';

/** Shared V2 button metrics, with Default's tablet row layout and light-surface text colours. */
export const defaultButtonClasses = [
  heroButtonClasses,
  'md:w-auto',
  'aria-disabled:opacity-50 aria-disabled:bg-ahav2-surface-interactive-disabled! aria-disabled:text-ahav2-text-disabled!',
].join(' ');

export const defaultButtonVariantClasses: Record<ButtonVariant, string> = {
  primary: heroButtonVariantClasses.primary,
  secondary: heroButtonVariantClasses.secondary,
  tertiary: [
    'bg-transparent! text-ahav2-button-tertiary-text-default!',
    'hover:bg-ahav2-button-tertiary-bg-hover! active:bg-ahav2-button-tertiary-bg-hover!',
    'hover:text-ahav2-button-tertiary-text-default! active:text-ahav2-button-tertiary-text-default!',
    'focus-visible:bg-ahav2-button-tertiary-bg-hover!',
  ].join(' '),
  link: [
    'bg-transparent! text-ahav2-button-link-text! underline underline-offset-4',
    'hover:text-ahav2-button-link-text! active:text-ahav2-button-link-text!',
    'hover:bg-ahav2-button-tertiary-bg-hover! active:bg-ahav2-button-tertiary-bg-hover!',
  ].join(' '),
};
