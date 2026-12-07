'use client';

import { useContext, type ReactNode } from 'react';
import { GlobalNavigationContext } from './global-navigation-context';

/**
 * Renders its children only inside a GlobalNavigation, and the fallback anywhere else. Nav Link
 * List's Global Nav Links variant reads the nav's state, which throws outside it, and authors can
 * place the same rendering in any placeholder.
 */
export function GlobalNavigationOnly({
  children,
  fallback = null,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return useContext(GlobalNavigationContext) ? children : fallback;
}
