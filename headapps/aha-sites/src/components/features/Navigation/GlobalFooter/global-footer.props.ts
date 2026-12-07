import type { Field, ImageField } from '@sitecore-content-sdk/nextjs';
import type { FooterUIProps } from '@/design-system/organisms/GlobalFooter';
import type {
  CompatibleDatasource,
  CompatibleField,
  PlaceholderComponentProps,
} from '@/lib/component-props';

/** The Global Footer datasource template. */
export interface GlobalFooterFields {
  /** The footer's invisible H2, read by screen readers. */
  Heading?: CompatibleField<Field<string>>;
  Logo?: CompatibleField<ImageField>;
  /** Multi-line Text: line breaks are kept when rendered. */
  Description?: CompatibleField<Field<string>>;
}

export interface GlobalFooterProps
  extends
    PlaceholderComponentProps,
    Pick<FooterUIProps, 'navigationLabel' | 'logoLabel' | 'homeLink'> {
  fields?: CompatibleDatasource<GlobalFooterFields>;
}
