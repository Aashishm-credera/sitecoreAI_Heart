'use client';

import { createContext, useContext } from 'react';
import type { GlobalNavigationLabels } from './global-navigation.props';

/**
 * The compact drawer shows one level at a time: the menus (L1), a Global Nav Mega Menu (L2), one
 * of its Page Link Lists (L3), or a utility drawer (domains, languages).
 */
export type GlobalNavigationLevel = 'menus' | 'menu' | 'list' | 'utility';

export interface GlobalNavigationState {
  /** Compact: the drawer is open. Wide: a mega menu is open. */
  isOpen: boolean;
  menuId: string | null;
  listId: string | null;
  utilityId: string | null;
  /** Which way the compact levels slide. */
  direction: 'forward' | 'back';
  /** Wide: another mega menu was already open, so the drawer swaps content instead of reopening. */
  isSwitching: boolean;
}

export interface GlobalNavigationContextValue extends GlobalNavigationState {
  level: GlobalNavigationLevel;
  labels: GlobalNavigationLabels;
  isEditing: boolean;
  selectMenu: (id: string) => void;
  selectList: (id: string) => void;
  selectUtility: (id: string) => void;
  back: () => void;
}

export const GlobalNavigationContext = createContext<GlobalNavigationContextValue | null>(null);

export function useGlobalNavigation() {
  const context = useContext(GlobalNavigationContext);
  if (!context)
    throw new Error('Global Navigation parts must be rendered inside <GlobalNavigation>.');
  return context;
}
