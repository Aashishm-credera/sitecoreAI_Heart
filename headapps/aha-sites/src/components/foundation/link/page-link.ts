import type { LinkFieldValue } from '@sitecore-content-sdk/nextjs';
import { getLinkDestination, type LinkDestination } from './link-field';

/**
 * Resolves a Page Link: a referenced page (Page Item) whose meta fields can be overridden on the
 * Page Link item itself. Every Page Link List variant uses these, so an override behaves the same
 * whichever variant draws it.
 */

/** A Text or Image field, by the shape of its value. */
export interface PageLinkField {
  value?: unknown;
}

const textOf = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

/** A text field with text, or an image field with a src. */
export const hasFieldValue = (field: PageLinkField | null | undefined): boolean => {
  const value = field?.value;
  return Boolean(
    typeof value === 'string' ? value.trim() : textOf((value as { src?: unknown })?.src)
  );
};

/** The first field with a value, so an empty override falls back to the next source. */
export const firstWithValue = <T extends PageLinkField>(
  ...fields: Array<T | null | undefined>
): T | undefined => fields.find((field): field is T => hasFieldValue(field));

/**
 * The Link override when it has a destination, otherwise the Page Item's URL. The href carries
 * the override's querystring and anchor. Undefined when neither has a safe destination.
 */
export const getPageLinkDestination = (
  override: LinkFieldValue | null | undefined,
  pagePath: unknown
): LinkDestination | undefined =>
  getLinkDestination(textOf(override?.href) ? override : { href: textOf(pagePath) });
