import { GlobalNavLinks } from './GlobalNavLinks';
import { GlobalNavExtLinks, GlobalNavIconLinks } from './GlobalNavPromoLinks';
import { FooterDefault, FooterLinks, GlobalFooterInlineLinks } from './FooterPageLinks';
import type { PageLinkListProps, PageLinkListVariant } from './page-link-list.props';

export type { PageLink, PageLinkListProps, PageLinkListVariant } from './page-link-list.props';

const VARIANTS = {
  FooterDefault,
  FooterLinks,
  GlobalFooterInlineLinks,
  GlobalNavLinks,
  GlobalNavIconLinks,
  GlobalNavExtLinks,
} satisfies Record<PageLinkListVariant, unknown>;

/**
 * Page Link List: a standalone component whose variant decides how its Page Links are drawn.
 * The Global Nav variants go in a Global Nav Mega Menu's nav-col placeholders, the Footer ones in
 * the Global Footer.
 */
export function PageLinkList({ variant, ...props }: PageLinkListProps) {
  const Variant = VARIANTS[variant];
  return <Variant {...props} />;
}
