'use client';

import type { ComponentProps } from 'react';
import { buttonVariants } from '@/design-system/atoms/BaseButton/button-variants';

export interface BaseSkipLinkProps extends Omit<ComponentProps<'a'>, 'href'> {
  /** The id of the main content, which needs `tabIndex={-1}` to accept focus. */
  targetId?: string;
}

/**
 * The first focusable element on the page. Browsers only scroll to a fragment, so activating it
 * moves focus itself, or the next Tab would start over at the top of the page. Without
 * JavaScript the fragment link still jumps.
 *
 * Figma has no design for it, so it borrows the primary button and shows centred at the top,
 * above the navigation, sliding in on Transition B. Until it has focus it waits just above the
 * viewport instead of being sr-only: revealing an sr-only element resets its padding.
 */
export function BaseSkipLink({
  targetId = 'main-content',
  children = 'Skip to main content',
  className = '',
  onClick,
  ...props
}: BaseSkipLinkProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-(--aha-spacing-inset-sm) z-60 flex justify-center">
      <a
        {...props}
        href={`#${targetId}`}
        onClick={(event) => {
          onClick?.(event);
          const target = document.getElementById(targetId);
          if (!target) return;
          event.preventDefault();
          target.focus();
        }}
        className={buttonVariants({
          variant: 'primary',
          className: `pointer-events-auto not-focus:-translate-y-[calc(100%+2*var(--aha-spacing-inset-sm))] focus:animate-in focus:fade-in focus:slide-in-from-top-4 [--tw-animation-duration:var(--aha-transition-component-duration)] [--tw-ease:var(--aha-transition-component-easing)] motion-reduce:animate-none ${className}`,
        })}
      >
        {children}
      </a>
    </div>
  );
}
