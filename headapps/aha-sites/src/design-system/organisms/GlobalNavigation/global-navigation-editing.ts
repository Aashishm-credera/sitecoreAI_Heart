/**
 * Page Builder reloads the canvas after every change, which would close the mega menu an author
 * is working in. While editing, the open menu is kept for the browser tab so it reopens after the
 * reload. Storage can be denied, so every access is guarded and the menu then simply starts closed.
 */
export const EDITING_MENU_SESSION_KEY = 'aha:global-navigation:editing-menu';

export function readEditingMenu(): string | null {
  try {
    return window.sessionStorage.getItem(EDITING_MENU_SESSION_KEY);
  } catch {
    return null;
  }
}

export function writeEditingMenu(menuId: string | null): void {
  try {
    if (menuId) {
      window.sessionStorage.setItem(EDITING_MENU_SESSION_KEY, menuId);
    } else {
      window.sessionStorage.removeItem(EDITING_MENU_SESSION_KEY);
    }
  } catch {
    // Storage denied: the menu closes on reload, as it did before.
  }
}
