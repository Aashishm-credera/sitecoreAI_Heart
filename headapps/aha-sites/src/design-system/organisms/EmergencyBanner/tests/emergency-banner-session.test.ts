import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(() => vi.resetModules());
afterEach(() => vi.unstubAllGlobals());

function mockBrowser(denied = false) {
  const events = new EventTarget();
  const values = new Map<string, string>();
  const browser = {
    sessionStorage: {
      getItem: vi.fn((key: string) => {
        if (denied) throw new Error('Storage denied');
        return values.get(key) ?? null;
      }),
      setItem: vi.fn((key: string, value: string) => {
        if (denied) throw new Error('Storage denied');
        values.set(key, value);
      }),
    },
    addEventListener: events.addEventListener.bind(events),
    removeEventListener: events.removeEventListener.bind(events),
    dispatchEvent: events.dispatchEvent.bind(events),
  };
  vi.stubGlobal('window', browser);
  return browser;
}

describe('session dismissal', () => {
  it('persists in sessionStorage and notifies all mounted instances', async () => {
    const browser = mockBrowser();
    const session = await import('../emergency-banner-session');
    const listener = vi.fn();
    const unsubscribe = session.subscribeDismissal(listener);
    expect(session.getServerDismissed()).toBe(false);
    expect(session.getDismissed()).toBe(false);
    session.dismissForSession();
    expect(browser.sessionStorage.setItem).toHaveBeenCalledWith(
      session.EMERGENCY_BANNER_SESSION_KEY,
      'true'
    );
    expect(session.getDismissed()).toBe(true);
    expect(listener).toHaveBeenCalledTimes(1);
    browser.dispatchEvent(new Event('storage'));
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
    session.dismissForSession();
    browser.dispatchEvent(new Event('storage'));
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('falls back to memory when storage is denied', async () => {
    mockBrowser(true);
    const session = await import('../emergency-banner-session');
    expect(session.getDismissed()).toBe(false);
    session.dismissForSession();
    expect(session.getDismissed()).toBe(true);
  });

  it('stays dismissed after a reload and reappears in a new browser session', async () => {
    mockBrowser();
    const session = await import('../emergency-banner-session');
    session.dismissForSession();

    // Reload the module while keeping the current tab's session storage.
    vi.resetModules();
    const reloadedSession = await import('../emergency-banner-session');
    expect(reloadedSession.getDismissed()).toBe(true);

    // A new session gets a fresh storage area.
    mockBrowser();
    expect(reloadedSession.getDismissed()).toBe(false);
  });

  it('has a deterministic server snapshot without a window', async () => {
    const session = await import('../emergency-banner-session');
    expect(session.getServerDismissed()).toBe(false);
    expect(session.getDismissed()).toBe(false);
  });
});
