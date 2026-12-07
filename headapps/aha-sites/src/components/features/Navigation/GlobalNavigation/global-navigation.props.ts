import type { Field, ImageField } from '@sitecore-content-sdk/nextjs';
import type {
  CompatibleDatasource,
  CompatibleField,
  PlaceholderComponentProps,
} from '@/lib/component-props';

/** The Global Navigation datasource template. */
export interface GlobalNavigationFields {
  Logo?: CompatibleField<ImageField>;
  /** _Accessibility Fields: names the nav landmark apart from the Utility Navigation. */
  AriaLabel?: CompatibleField<Field<string>>;
  /** The logo link to the home page. */
  LogoAriaLabel?: CompatibleField<Field<string>>;
  /** The compact menu button while the drawer is closed. */
  OpenMenuAriaLabel?: CompatibleField<Field<string>>;
  /** The compact menu button while the drawer is open. */
  CloseMenuAriaLabel?: CompatibleField<Field<string>>;
  /** The Back button of the compact drawer levels. */
  BackAriaLabel?: CompatibleField<Field<string>>;
}

export interface GlobalNavigationProps extends PlaceholderComponentProps {
  fields?: CompatibleDatasource<GlobalNavigationFields>;
}
