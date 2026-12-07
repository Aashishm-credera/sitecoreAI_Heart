export const EMERGENCY_BANNER_SESSION_KEY = 'aha:emergency-banner:dismissed';
const CHANGE_EVENT = 'aha:emergency-banner-dismissed';
let memoryDismissed = false;

export function getDismissed(): boolean {
  try {
    return window.sessionStorage.getItem(EMERGENCY_BANNER_SESSION_KEY) === 'true';
  } catch {
    return memoryDismissed;
  }
}

export function getServerDismissed(): boolean {
  return false;
}

export function subscribeDismissal(listener: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(CHANGE_EVENT, listener);
    window.removeEventListener('storage', listener);
  };
}

export function dismissForSession(): void {
  try {
    window.sessionStorage.setItem(EMERGENCY_BANNER_SESSION_KEY, 'true');
  } catch {
    // Storage can be denied. Preserve dismissal through client-side navigation in memory.
    memoryDismissed = true;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
