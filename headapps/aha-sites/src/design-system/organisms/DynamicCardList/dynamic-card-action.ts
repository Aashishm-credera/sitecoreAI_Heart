import type { ActionTarget } from '@/design-system/atoms/BaseActionLink';
import { OPEN_MODAL_EVENT } from '@/design-system/atoms/BaseActionLink';

export interface DynamicCardBrowser {
  open: (href: string, target: string, features: string) => unknown;
  location: { assign: (href: string) => void };
  dispatchEvent: (event: Event) => boolean;
}

/** Execute an already validated action from a native button's click (also Enter/Space). */
export function activateDynamicCard(action: ActionTarget, browser: DynamicCardBrowser = window) {
  if ('modalId' in action) {
    browser.dispatchEvent(
      new CustomEvent(OPEN_MODAL_EVENT, { detail: { modalId: action.modalId } })
    );
  } else if (action.target === '_blank') {
    browser.open(action.href, '_blank', 'noopener,noreferrer');
  } else {
    browser.location.assign(action.href);
  }
}
