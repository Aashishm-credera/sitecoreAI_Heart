import type { Field, ImageField, LinkField, RichTextField } from '@sitecore-content-sdk/nextjs';
import type { CompatibleDatasource, CompatibleField, ComponentProps } from '@/lib/component-props';

/** Content Block datasource template fields. Names are case-sensitive JSON keys. */
export interface AhaContentBlockFields {
  /** Single-Line Text. */
  Heading?: CompatibleField<Field<string>>;
  /** Rich Text: paragraphs, lists and inline links. */
  Description?: CompatibleField<RichTextField>;
  /** Image. */
  Image?: CompatibleField<ImageField>;
  /** Integer, 0-100 % from the left. Empty means centred. From the _Focal Point base template. */
  FocalPointX?: CompatibleField<Field<string | number>>;
  /** Integer, 0-100 % from the top. Empty means centred. */
  FocalPointY?: CompatibleField<Field<string | number>>;
  /** General Link. */
  CallToActionLeft?: CompatibleField<LinkField>;
  /** Droplist of CallToActionVariants item names: Primary, Secondary or Tertiary. */
  CtaLeftVariant?: CompatibleField<Field<string>>;
  /** General Link. */
  CallToActionRight?: CompatibleField<LinkField>;
  /** Droplist of CallToActionVariants item names: Primary, Secondary or Tertiary. */
  CtaRightVariant?: CompatibleField<Field<string>>;
  /**
   * Single-Line Text from `_Adaptive Color`: a hex colour sampled from the image. Hero Image
   * Banner darkens its scrim towards it.
   */
  AdaptiveColor?: CompatibleField<Field<string>>;
}

/**
 * The AHA Content Block rendering's headless variants. Each matches a variant item name under
 * Presentation/Headless Variants/Content Block and the component export of the same name.
 */
export type AhaContentBlockVariant = 'Default' | 'SimpleBlock' | 'HeroImageBanner' | 'ImageBanner';

export interface AhaContentBlockProps extends ComponentProps {
  fields?: CompatibleDatasource<AhaContentBlockFields>;
}

/**
 * The model the Content Block UI component receives. Fields are passed whole (value and
 * editing metadata) so the UI component renders them with Content SDK field components and
 * Page Builder can edit them inline.
 */
export interface AhaContentBlockUIProps {
  /** Rendering Identifier, used as the element id. */
  id?: string;
  /** Rendering styles (params.styles). */
  className?: string;
  HeadingField?: Field<string> | null;
  /** Sanitized on the published page; the authored value in Page Builder. */
  DescriptionField?: RichTextField | null;
  ImageField?: ImageField | null;
  LinkField?: LinkField | null;
  isPageEditing?: boolean;
}
