/** Card Fill Color, the author style a non-interactive card takes its surface from. */
export type CardColorway = 'gray' | 'white';

const COLORWAY_SURFACE: Record<CardColorway, string> = {
  gray: 'bg-ahav2-surface-raised-subtle',
  white: 'bg-ahav2-surface-raised-default',
};

/**
 * The Card Fill Color style arrives as `card-gray-fill` or `card-white-fill`, on a card's root or
 * on the Card List that holds it (Figma: a list is all gray or all white). Class selectors let
 * Page Builder swap it without a re-render and outrank the prop's surface; the card's own class
 * outranks the list's.
 */
const AUTHOR_STYLE_SURFACE =
  '[&.card-gray-fill]:bg-ahav2-surface-raised-subtle [&.card-white-fill]:bg-ahav2-surface-raised-default in-[.card-gray-fill]:bg-ahav2-surface-raised-subtle in-[.card-white-fill]:bg-ahav2-surface-raised-default';

export const cardSurface = (colorway: CardColorway): string =>
  `${COLORWAY_SURFACE[colorway]} ${AUTHOR_STYLE_SURFACE}`;

// A marker sits on the opposite surface so it reads against the card.
const COLORWAY_MARKER: Record<CardColorway, string> = {
  gray: 'bg-ahav2-surface-canvas-default',
  white: 'bg-ahav2-surface-canvas-subtle',
};

const AUTHOR_STYLE_MARKER =
  'in-[.card-gray-fill]:bg-ahav2-surface-canvas-default in-[.card-white-fill]:bg-ahav2-surface-canvas-subtle';

export const markerSurface = (colorway: CardColorway): string =>
  `${COLORWAY_MARKER[colorway]} ${AUTHOR_STYLE_MARKER}`;
