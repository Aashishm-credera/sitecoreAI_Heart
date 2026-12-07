import type { Field } from '@sitecore-content-sdk/nextjs';

const HEX_COLOR = /^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

/**
 * The Adaptive Color field (`_Adaptive Color` base template) as a CSS colour. Only hex values
 * pass, since the value lands in an inline style; anything else returns undefined so the
 * component keeps its neutral default.
 */
export const toAdaptiveColor = (field: Field<string> | undefined): string | undefined => {
  const value = typeof field?.value === 'string' ? field.value.trim() : '';
  if (!HEX_COLOR.test(value)) return undefined;
  return value.startsWith('#') ? value : `#${value}`;
};
