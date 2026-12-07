import type { ImageField, RichTextField, TextField } from '@sitecore-content-sdk/nextjs';
import type { ContentSdkLinkField } from '@/design-system/atoms/BaseButton/Button';
import type { CompatibleDatasource, CompatibleField } from '@/lib/component-props';

/** Resolved presentation fields. Sanitize DescriptionField before passing it to this UI. */
export interface ContentBlockProps {
  HeadingField?: TextField | null;
  DescriptionField?: RichTextField | null;
  ImageField?: ImageField | null;
  CTAField?: ContentSdkLinkField | null;
  /** Choose the heading level to fit the consuming page's hierarchy. */
  headingTag?: 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  id?: string;
  className?: string;
  isEditing?: boolean;
}

/** The four fields from the supplied Content Block datasource model. */
export interface ContentBlockFields {
  Heading?: CompatibleField<TextField> | null;
  Description?: CompatibleField<RichTextField> | null;
  Image?: CompatibleField<ImageField> | null;
  /** Sitecore General Link field. */
  Link?: CompatibleField<ContentSdkLinkField> | null;
  CTA?: CompatibleField<ContentSdkLinkField> | null;
}

export type ContentBlockDatasource = CompatibleDatasource<ContentBlockFields>;

/** Use the application's existing rich-text sanitizer at the content boundary. */
export type SanitizeContentBlockDescription = (html: string) => string;
