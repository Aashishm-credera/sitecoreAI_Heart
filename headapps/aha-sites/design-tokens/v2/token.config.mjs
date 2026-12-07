/**
 * v2 design-token pipeline policy (#240763).
 *
 * Human decisions live here; token values live in the Figma exports under `figma/`. The v2
 * pipeline runs in parallel with the legacy one (`design-tokens/token.config.mjs`) and never
 * reads or writes legacy inputs or outputs.
 */

import { BREAKPOINTS, BREAKPOINT_ORDER } from '../token.config.mjs';

/**
 * Prefix for every generated name. Distinct from the legacy `--aha-*` set so the two can ship
 * side by side without a name meaning two different values (both sets define, for example, a
 * `color/neutral/500` with different hex values). Changing it renames every v2 variable.
 */
export const PREFIX = 'ahav2';

/** Raw exports, one folder per collection, one `<mode>.tokens.json` per mode. */
export const FIGMA_EXPORT_DIR = 'design-tokens/v2/figma';
/** The single merged file the validator and generator run on. */
export const MERGED_SOURCE = 'design-tokens/v2/tokens.json';

export const OUTPUTS = {
  css: 'src/design-system/tokens/v2/generated/tokens.css',
  tokensJson: 'design-tokens/v2/generated/tokens.json',
  tokensTs: 'design-tokens/v2/generated/tokens.ts',
  issuesMd: 'design-tokens/v2/reports/issues.md',
  issuesJson: 'design-tokens/v2/reports/issues.json',
  changesMd: 'design-tokens/v2/reports/changes.md',
  changesJson: 'design-tokens/v2/reports/changes.json',
  baseline: 'design-tokens/v2/generated/baseline.json',
  changelog: 'design-tokens/v2/CHANGELOG.md',
};

/**
 * Every collection the design team exports, with the exact modes expected. Order is the merge
 * order and the CSS output order. A missing collection or mode fails validation, so a forgotten
 * download can't silently drop tokens.
 */
export const COLLECTIONS = {
  Primitives: ['Value'],
  Color: ['Light'],
  Shape: ['Value'],
  Spacing: BREAKPOINT_ORDER,
  Typography: BREAKPOINT_ORDER,
  Grid: BREAKPOINT_ORDER,
};

/** Collections whose modes are breakpoints. The smallest is the base; larger ones become
 * `@media (min-width)` overrides. Thresholds are shared with the legacy pipeline: they are the
 * client's device mapping, not a property of either token set. */
export const RESPONSIVE_COLLECTIONS = new Set(['Spacing', 'Typography', 'Grid']);
export { BREAKPOINTS, BREAKPOINT_ORDER };

/**
 * CSS names are derived from the Figma variable path, not from its Web code syntax. Paths are
 * unique by construction; the code syntax in the current file is not (two variables share
 * `--color-surface-brand-primary`, and `color/neutral/150` is named `--color-neutral-100`).
 * Divergent code syntax is reported in reports/issues.md for the design team to align.
 *
 * Semantic paths get a Tailwind v4 theme namespace, which is what turns them into utilities
 * (`bg-ahav2-text-primary`, `p-ahav2-inset-md`, `rounded-ahav2-md`). Primitive colors and sizes
 * deliberately do not, so there is no `bg-ahav2-red-600` to reach for instead of a semantic
 * token. Everything else becomes `--ahav2-<path>`. First match wins; `strip` is removed.
 */
export const NAMESPACES = [
  { collection: 'Primitives', strip: 'font/family/', css: `--font-${PREFIX}-` },
  { collection: 'Primitives', strip: 'ratio/', css: `--aspect-${PREFIX}-` },
  { collection: 'Color', strip: '', css: `--color-${PREFIX}-` },
  { collection: 'Spacing', strip: 'space/', css: `--spacing-${PREFIX}-` },
  { collection: 'Shape', strip: 'radius/', css: `--radius-${PREFIX}-` },
];

/**
 * Figma numbers carry no unit. Every `number` token must match exactly one rule, by path glob
 * (`*` = one segment, `**` = any number of segments). A number with no rule fails validation
 * instead of guessing, so a new kind of token forces a decision here.
 *
 *   rem    px value / ROOT_FONT_SIZE, for anything that should scale with the user's font size
 *   px     kept in px (hairlines and blur should not scale)
 *   ratio  Figma percentage / 100 (line height 160 -> 1.6)
 *   number emitted as-is (font weight, column count)
 */
export const ROOT_FONT_SIZE = 16;
export const UNIT_RULES = [
  { path: 'font/size/*', unit: 'rem' },
  { path: 'font/line-height/*', unit: 'ratio' },
  { path: 'font/weight/*', unit: 'number' },
  { path: 'type/**/font-size', unit: 'rem' },
  { path: 'type/**/line-height', unit: 'ratio' },
  { path: 'type/**/font-weight', unit: 'number' },
  { path: 'scale/*', unit: 'rem' },
  { path: 'space/**', unit: 'rem' },
  { path: 'radius/*', unit: 'rem' },
  { path: 'stroke/*', unit: 'px' },
  { path: 'border/*', unit: 'px' },
  { path: 'blur/*', unit: 'px' },
  { path: 'grid/columns', unit: 'number' },
  { path: 'grid/margin', unit: 'rem' },
  { path: 'grid/gutter', unit: 'rem' },
];

/**
 * Figma family name -> CSS value. Fonts load through next/font, which registers them under a
 * hashed family name exposed as a CSS variable (src/design-system/fonts/lub-dub.ts), so the
 * literal Figma name would never match. A family missing here fails validation: it needs a
 * next/font loader before it can be used.
 */
export const FONT_FAMILIES = {
  'Lub Dub': 'var(--font-lub-dub, Arial, Helvetica, sans-serif)',
};

/** Typography groups: any `type/...` node whose children include these leaves is a text style.
 * A child group holding only some of them (`type/body/md/bold`) is a variant that inherits the
 * rest from its parent. */
export const TYPOGRAPHY_ROOT = 'type';
export const TYPOGRAPHY_PROPERTIES = [
  'font-family',
  'font-size',
  'line-height',
  'font-weight',
  'font-style',
];

export const SUPPORTED_TYPES = new Set(['color', 'number', 'string']);
