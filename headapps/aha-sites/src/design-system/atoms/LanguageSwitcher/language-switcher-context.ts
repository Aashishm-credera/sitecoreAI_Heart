'use client';

import { createContext } from 'react';

/**
 * Set by a navigation whose slots can hold a Language Switcher rendering, such as the Utility
 * Navigation, so a switcher without its own `open` shares the bar's dropdown state and overlay.
 */
export const LanguageSwitcherOpenContext = createContext<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
} | null>(null);
