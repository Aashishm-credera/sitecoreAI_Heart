'use client';

import NextLink from 'next/link';
import {
  createContext,
  useContext,
  type AriaAttributes,
  type MouseEventHandler,
  type ReactNode,
} from 'react';

/**
 * Where a General Link goes. Authors set each link either to go to a page or to open a modal
 * (#241000), so one field renders as an anchor or as a button.
 */
export type ActionTarget =
  { href: string; target?: string } | { modalId: string; hasPopup?: 'dialog' | 'true' };

/**
 * The modal component (#241000) does not exist yet. Until it does, a modal link announces itself
 * on `window` and the modal can listen for it; nothing here depends on how it opens.
 */
export const OPEN_MODAL_EVENT = 'aha:open-modal';

/**
 * Set by whatever renders the links (the Global Navigation, for now), so every link inside it
 * tells assistive technology what the eye sees:
 * - newTabLabel: dictionary phrase read after a link that opens a new tab ("opens in a new tab");
 * - currentPath: the current page's path, so a link to it is marked as the current page.
 * Without a provider, links render as before.
 */
export const ActionLinkContext = createContext<{ newTabLabel?: string; currentPath?: string }>({});

const trimSlash = (path: string) => path.replace(/(.)\/+$/, '$1');

/** Only site-relative hrefs can be the current page; query and hash do not count. */
function isCurrentPage(href: string, currentPath?: string) {
  if (!currentPath || !href.startsWith('/') || href.startsWith('//')) return false;
  return trimSlash(href.split(/[?#]/)[0]) === trimSlash(currentPath);
}

export interface BaseActionLinkProps extends AriaAttributes {
  link: ActionTarget;
  id?: string;
  className?: string;
  /** Runs before the link goes anywhere, for a menu that should close behind it. */
  onClick?: MouseEventHandler<HTMLElement>;
  /** Lets Page Builder swap the root's style classes live, when the link is a rendering's root. */
  'data-class-change'?: boolean;
  children: ReactNode;
}

/** An anchor for a destination, a button for a modal, so each keeps its native semantics. */
export function BaseActionLink({
  link,
  id,
  className = '',
  onClick,
  children,
  ...aria
}: BaseActionLinkProps) {
  const { newTabLabel, currentPath } = useContext(ActionLinkContext);
  if ('modalId' in link) {
    return (
      <button
        {...aria}
        id={id}
        type="button"
        aria-haspopup={link.hasPopup ?? 'dialog'}
        onClick={(event) => {
          onClick?.(event);
          window.dispatchEvent(
            new CustomEvent(OPEN_MODAL_EVENT, { detail: { modalId: link.modalId } })
          );
        }}
        // Joined, not merged: cn() drops a text-label-* utility that sits beside a text colour.
        className={`cursor-pointer text-left ${className}`}
      >
        {children}
      </button>
    );
  }

  const newTabNote = link.target === '_blank' && newTabLabel ? ` (${newTabLabel})` : '';
  const ariaLabel = aria['aria-label'];

  return (
    <NextLink
      {...aria}
      id={id}
      href={link.href}
      target={link.target}
      rel={link.target === '_blank' ? 'noopener noreferrer' : undefined}
      onClick={onClick}
      aria-current={isCurrentPage(link.href, currentPath) ? 'page' : aria['aria-current']}
      // An aria-label replaces the link's content as its name, hiding the new-tab note below.
      aria-label={ariaLabel ? `${ariaLabel}${newTabNote}` : undefined}
      className={`no-underline ${className}`}
    >
      {children}
      {newTabNote && <span className="sr-only">{newTabNote}</span>}
    </NextLink>
  );
}
