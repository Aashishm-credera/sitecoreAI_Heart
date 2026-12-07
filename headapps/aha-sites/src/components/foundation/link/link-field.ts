import type { LinkFieldValue } from '@sitecore-content-sdk/nextjs';
import { isSafeButtonHref } from '@/design-system/atoms/BaseButton/link-utils';

/** Where a General Link goes, ready for an anchor. */
export interface LinkDestination {
  href: string;
  target?: string;
}

const textOf = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

/**
 * A General Link's destination with its querystring and anchor in the href, so components only
 * need the final URL. Undefined when the link has no destination or would run script.
 */
export const getLinkDestination = (
  link: LinkFieldValue | null | undefined
): LinkDestination | undefined => {
  const href = textOf(link?.href);
  if (!isSafeButtonHref(href)) return undefined;

  const query = textOf(link?.querystring);
  const anchor = textOf(link?.anchor);
  return {
    href: [
      href,
      query && !query.startsWith('?') ? `?${query}` : query,
      anchor && !anchor.startsWith('#') ? `#${anchor}` : anchor,
    ].join(''),
    target: textOf(link?.target) || undefined,
  };
};

/**
 * Whether the author picked External Link in the General Link dialog. Link type is the author's
 * intent; an internal link can still carry an absolute URL in a multisite setup.
 */
export const isExternalLink = (link: LinkFieldValue | null | undefined): boolean =>
  textOf(link?.linktype).toLowerCase() === 'external';
