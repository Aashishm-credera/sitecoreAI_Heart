export type LabelIconPosition = 'left' | 'right';

/**
 * Normalize a Label item's "Icon Position" droplist value ("Left" / "Right").
 * Returns undefined when the field is empty or holds an unknown value, so the
 * Label atom falls back to its default (left).
 *
 * The rendering-level Label Icon Position style (`label-icon-left` / `label-icon-right`)
 * is applied in CSS by the Label atom, not here.
 */
export const parseLabelIconPosition = (value: unknown): LabelIconPosition | undefined => {
  if (typeof value !== 'string') return undefined;

  const normalized = value.trim().toLowerCase();
  return normalized === 'left' || normalized === 'right' ? normalized : undefined;
};
