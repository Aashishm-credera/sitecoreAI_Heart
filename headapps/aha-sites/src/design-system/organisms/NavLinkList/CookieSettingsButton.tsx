'use client';

import type { ReactNode } from 'react';

declare global {
  interface Window {
    /** OneTrust's consent SDK, present once its script has loaded. */
    OneTrust?: { ToggleInfoDisplay?: () => void };
  }
}

interface CookieSettingsButtonProps {
  className?: string;
  children: ReactNode;
}

/**
 * Opens OneTrust's Privacy Preference Center. It calls the SDK on click rather than carrying
 * `ot-sdk-show-settings`, which OneTrust binds only once when it loads: a footer that mounts later
 * would get no handler, and one that did get it would toggle the center twice. Until the SDK has
 * loaded the click does nothing.
 */
export function CookieSettingsButton({ className = '', children }: CookieSettingsButtonProps) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={() => window.OneTrust?.ToggleInfoDisplay?.()}
      // Joined, not merged: cn() drops a text-label-* utility that sits beside a text colour.
      className={`cursor-pointer text-left ${className}`}
    >
      {children}
    </button>
  );
}
