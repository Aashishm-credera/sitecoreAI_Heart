import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  EDITING_MENU_SESSION_KEY,
  readEditingMenu,
  writeEditingMenu,
} from '../global-navigation-editing';

afterEach(() => vi.unstubAllGlobals());

function mockStorage(denied = false) {
  const values = new Map<string, string>();
  const guard = () => {
    if (denied) throw new Error('Storage denied');
  };
  vi.stubGlobal('window', {
    sessionStorage: {
      getItem: (key: string) => (guard(), values.get(key) ?? null),
      setItem: (key: string, value: string) => (guard(), void values.set(key, value)),
      removeItem: (key: string) => (guard(), void values.delete(key)),
    },
  });
  return values;
}

describe('the menu kept open while editing', () => {
  it('stores the open menu and forgets it once closed', () => {
    const values = mockStorage();
    expect(readEditingMenu()).toBeNull();

    writeEditingMenu('menu-uid');
    expect(values.get(EDITING_MENU_SESSION_KEY)).toBe('menu-uid');
    expect(readEditingMenu()).toBe('menu-uid');

    writeEditingMenu(null);
    expect(values.has(EDITING_MENU_SESSION_KEY)).toBe(false);
  });

  it('starts closed when storage is denied', () => {
    mockStorage(true);
    expect(() => writeEditingMenu('menu-uid')).not.toThrow();
    expect(readEditingMenu()).toBeNull();
  });
});
