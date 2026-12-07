/**
 * A length token, in px, for code that positions things itself. Tokens are written in rem, and
 * a custom property reads back as written, so `parseFloat` alone takes "1rem" for 1px.
 */
export function readLengthToken(element: Element, property: string) {
  const value = getComputedStyle(element).getPropertyValue(property).trim();
  const length = Number.parseFloat(value) || 0;
  if (!value.endsWith('rem')) return length;
  return length * Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
}
