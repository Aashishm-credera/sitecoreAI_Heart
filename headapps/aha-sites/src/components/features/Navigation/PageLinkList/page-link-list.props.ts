import type {
  Field,
  ImageField,
  Item,
  LinkField,
  RichTextField,
} from '@sitecore-content-sdk/nextjs';
import type { CompatibleDatasource, CompatibleField, ComponentProps } from '@/lib/component-props';

/** Meta fields of the page a Page Link references, used when its override field is empty. */
export interface LinkedPage {
  url?: { path?: string } | null;
  PageTitle?: { value?: string } | null;
  MetaDescription?: { value?: string } | null;
  OpenGraphImage?: CompatibleField<ImageField> | null;
}

/** One Page Link: a child item of the Page Link template. */
export interface PageLinkFields {
  id: string;
  /** Droptree of a site page. */
  PageItem?: { targetItem?: LinkedPage | null } | null;
  /** Overrides the Page Item link, e.g. with an external URL or a page anchor. */
  Link?: CompatibleField<LinkField> | null;
  /** Overrides the page's social image. */
  Image?: CompatibleField<ImageField> | null;
  /** From `_IconPicker`. Droptree of Icon items; resolve with `getIconName`. */
  Icon?: CompatibleField<Item> | null;
  /** Overrides the page's meta title. Limited to 60 characters. */
  Title?: CompatibleField<Field<string>> | null;
  /** Overrides the page's meta description. */
  Description?: CompatibleField<Field<string>> | null;
  /** From `_Accessibility Fields`. Replaces the link's accessible name when set. */
  AriaLabel?: CompatibleField<Field<string>> | null;
}

export interface PageLinkListFields {
  /** Rich Text so it can hold superscript and subscript. Limited to 120 visible characters. */
  Heading?: CompatibleField<RichTextField> | null;
  children?: { results?: Array<PageLinkFields | null> | null } | null;
}

/** The Heart `Settings/Site Metadata Settings` item, queried by ID next to the datasource. */
export interface PageLinkListSiteSettings {
  GlobalSocialFallbackImage?: CompatibleField<ImageField> | null;
}

export interface PageLinkListProps extends ComponentProps {
  fields?: CompatibleDatasource<PageLinkListFields> & {
    data?: { siteSettings?: PageLinkListSiteSettings | null };
  };
}
