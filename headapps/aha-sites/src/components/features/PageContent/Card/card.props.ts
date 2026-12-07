import type { Field, ImageField, Item, LinkField } from '@sitecore-content-sdk/nextjs';
import type { CompatibleDatasource, CompatibleField, ComponentProps } from '@/lib/component-props';

/** Fields of the Card datasource template. Names are case-sensitive JSON keys. */
export interface CardFields {
  /** Single-Line Text */
  Title?: CompatibleField<Field<string>>;
  /** Multi-Line Text */
  Description?: CompatibleField<Field<string>>;
  /** Image */
  Image?: CompatibleField<ImageField>;
  /** General Link */
  Link?: CompatibleField<LinkField>;
  /** Single-Line Text: a hex colour the photo darkens towards, e.g. `#C10E21`. */
  AdaptiveColor?: CompatibleField<Field<string>>;
  /**
   * Droptree of Icon items, from `_IconPicker`. Resolve it with `getIconName` from
   * foundation/icon/icon-field.
   */
  Icon?: CompatibleField<Item> | null;
  /** Integer, from `_Focal Point`: 0–100 % of the image width; empty means centered. */
  FocalPointX?: CompatibleField<Field<string | number>> | null;
  /** Integer, from `_Focal Point`: 0–100 % of the image height; empty means centered. */
  FocalPointY?: CompatibleField<Field<string | number>> | null;
}

/**
 * The Card rendering's headless variants. Each matches a variant item name under
 * Presentation/Headless Variants/Card and the component export of the same name.
 */
export type CardVariant = 'Default' | 'HeroCard' | 'IconCard';

export interface CardProps extends ComponentProps {
  fields?: CompatibleDatasource<CardFields>;
}
