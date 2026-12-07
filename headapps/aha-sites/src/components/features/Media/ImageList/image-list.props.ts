import type {
  Field,
  ImageField,
  Item,
  LinkField,
  RichTextField,
} from '@sitecore-content-sdk/nextjs';
import type { CompatibleDatasource, CompatibleField, ComponentProps } from '@/lib/component-props';
import type { IconName } from '@/design-system/design/icons';
import type { ActionTarget } from '@/design-system/atoms/BaseActionLink';

/** One child item of the Image template. Names are the GraphQL aliases (case-sensitive). */
export interface ImageListItemFields {
  id: string;
  /** Item name, useful as a fallback label. */
  name?: string;
  /** Image File: Image. */
  ImageFile?: CompatibleField<ImageField> | null;
  /** Image Caption: Single-Line Text. */
  ImageCaption?: CompatibleField<Field<string>> | null;
  /** Link: General Link. */
  Link?: CompatibleField<LinkField> | null;
  /** From `_IconPicker`. Used by the FooterIcons and StateSocials variants. */
  Icon?: CompatibleField<Item | null> | null;
  /** From `_Accessibility Fields`. Used when a linked image has no descriptive alt text. */
  AriaLabel?: CompatibleField<Field<string>> | null;
}

/** The Image List datasource template. */
export interface ImageListFields {
  /** Single-Line Text. */
  Heading?: CompatibleField<Field<string>> | null;
  /** Rich Text. */
  Description?: CompatibleField<RichTextField> | null;
  children?: { results?: Array<ImageListItemFields | null> | null } | null;
}

export interface ImageListProps extends ComponentProps {
  fields?: CompatibleDatasource<ImageListFields>;
}

/**
 * One image the Image List UI component receives. Fields are passed whole (value and editing
 * metadata) so the UI component renders them with Content SDK field components and Page Builder
 * can edit them inline. An empty field is `null` on the published page.
 */
export interface ImageListItemUIProps {
  id: string;
  ImageFileField?: ImageField | null;
  ImageCaptionField?: Field<string> | null;
  link?: ActionTarget;
  icon?: IconName;
  ariaLabel?: string;
}

/** The model the Image List UI component receives. */
export interface ImageListUIProps {
  /** Rendering Identifier, used as the element id. */
  id?: string;
  /** Rendering styles (params.styles). */
  className?: string;
  HeadingField?: Field<string> | null;
  DescriptionField?: RichTextField | null;
  Images: ImageListItemUIProps[];
  isPageEditing?: boolean;
}
