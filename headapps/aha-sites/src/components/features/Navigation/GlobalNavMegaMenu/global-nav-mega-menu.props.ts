import type { Field, LinkField } from '@sitecore-content-sdk/nextjs';
import type {
  CompatibleDatasource,
  CompatibleField,
  PlaceholderComponentProps,
} from '@/lib/component-props';

/** The Global Nav Mega Menu datasource template. */
export interface GlobalNavMegaMenuFields {
  /** The level 1 link in the bar, and the heading of the compact level 2 view. Required. */
  MenuLinkTitle?: CompatibleField<Field<string>>;
  /** The drawer link under the columns, and the link of the compact level 2 heading. */
  MenuCta?: CompatibleField<LinkField>;
}

export interface GlobalNavMegaMenuProps extends PlaceholderComponentProps {
  fields?: CompatibleDatasource<GlobalNavMegaMenuFields>;
}
