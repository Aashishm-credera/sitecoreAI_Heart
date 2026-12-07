import type { ReactNode } from 'react';
import { BLOCK_ENTER, COLUMN_ENTER } from './global-navigation-styles';

/**
 * One column of a Global Nav Mega Menu: the nav-col1 to nav-col4 placeholders. It owns how any
 * block authors place in it behaves in the drawer, so a Card, Nav Link List or Page Link List
 * needs no navigation variant of its own:
 *
 * - wide: the column drops in by 12px as the menu opens or switches (Figma prototype);
 * - compact: each block slides in with its level, and in a list's level 3 view everything except
 *   that list steps aside (the list marks itself `data-nav-active`);
 * - compact: cards turn landscape and narrower, as in the Figma drill-down.
 *
 * Wide, the menu is always a four-column grid. `column` pins this column to its track, so an
 * empty column leaves a gap instead of the others widening to fill the menu.
 */

/** Written out in full: Tailwind cannot see an interpolated class. */
const COLUMN_START = {
  1: 'lg:col-start-1',
  2: 'lg:col-start-2',
  3: 'lg:col-start-3',
  4: 'lg:col-start-4',
} as const;

export type GlobalNavigationColumnNumber = keyof typeof COLUMN_START;

export function GlobalNavigationColumn({
  column,
  children,
}: {
  /** Which of the four tracks it sits in. Unset, it takes the next free one. */
  column?: GlobalNavigationColumnNumber;
  children: ReactNode;
}) {
  return (
    <div
      className={[
        'flex min-w-0 flex-col max-lg:gap-(--aha-spacing-gap-xs) lg:row-start-1 lg:gap-(--aha-spacing-gap-2xl)',
        column ? COLUMN_START[column] : '',
        COLUMN_ENTER,
        BLOCK_ENTER,
        'max-lg:group-data-[level=list]/panel:[&>:not([data-nav-active])]:hidden max-lg:group-data-[level=list]/panel:[&:not(:has(>[data-nav-active]))]:hidden',
        'max-lg:[--card-aspect-ratio:320/232] max-lg:[--card-max-width:var(--aha-layout-width-320)] max-lg:[&>:is(a,button)]:my-(--aha-spacing-inset-lg)',
      ].join(' ')}
    >
      {children}
    </div>
  );
}
