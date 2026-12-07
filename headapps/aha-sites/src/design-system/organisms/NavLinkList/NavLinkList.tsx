import { NavLinkListDefault } from './NavLinkListDefault';
import { NavLinkListGlobalNav } from './NavLinkListGlobalNav';
import { NavLinkListInline } from './NavLinkListInline';
import type { NavLinkListProps, NavLinkListVariant } from './nav-link-list.props';

const VARIANTS = {
  Default: NavLinkListDefault,
  GlobalNavLinks: NavLinkListGlobalNav,
  GlobalFooterInlineLinks: NavLinkListInline,
} satisfies Record<NavLinkListVariant, unknown>;

/**
 * Nav Link List: one group of General Links. Default draws the footer's lists; Global Nav Links
 * goes in a Global Nav Mega Menu's nav-col placeholders; Global Footer Inline Links is the footer's
 * wrapping legal row. A column is built by stacking lists.
 */
export function NavLinkList({ variant, ...props }: NavLinkListProps) {
  const Variant = VARIANTS[variant];
  return <Variant {...props} />;
}
