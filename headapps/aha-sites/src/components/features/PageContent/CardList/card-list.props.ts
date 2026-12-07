import type {
  Field,
  ImageField,
  Item,
  LinkField,
  RichTextField,
} from '@sitecore-content-sdk/nextjs';
import type { CompatibleDatasource, CompatibleField, ComponentProps } from '@/lib/component-props';

/** One Card child item of the Card List. Names are the GraphQL aliases (case-sensitive). */
export interface CardListItemFields {
  id: string;
  /** Item name. */
  name?: string;
  /** Single-Line Text */
  Title?: CompatibleField<Field<string>> | null;
  /** Multi-Line Text */
  Description?: CompatibleField<Field<string>> | null;
  /** Image */
  Image?: CompatibleField<ImageField> | null;
  /** General Link */
  Link?: CompatibleField<LinkField> | null;
  /** Single-Line Text: a hex colour a Hero Card's photo darkens towards, e.g. `#C10E21`. */
  AdaptiveColor?: CompatibleField<Field<string>> | null;
  /** Droptree of Icon items, from `_IconPicker`. Used by the Icon Card design. */
  Icon?: CompatibleField<Item> | null;
  /** Integer, from `_Focal Point`: 0–100 % of the image width; empty means centered. */
  FocalPointX?: CompatibleField<Field<string | number>> | null;
  /** Integer, from `_Focal Point`: 0–100 % of the image height; empty means centered. */
  FocalPointY?: CompatibleField<Field<string | number>> | null;
}

/** The Card List datasource template. */
export interface CardListFields {
  /** Rich Text, kept to text plus superscript and subscript. */
  Heading?: CompatibleField<RichTextField> | null;
  /** Rich Text: paragraphs, lists and inline links. */
  Description?: CompatibleField<RichTextField> | null;
  /** General Link: the list's call to action. */
  Link?: CompatibleField<LinkField> | null;
  /** Card child items, in content tree order. */
  children?: { results?: Array<CardListItemFields | null> | null } | null;
}

/**
 * The Card List rendering's headless variants. Each matches a variant item name under
 * Presentation/Headless Variants/Card List and the component export of the same name. The list's
 * variant decides how every child card renders; the cards' own variant is not used.
 */
export type CardListVariant = 'Default' | 'HeroCardList' | 'IconCardList' | 'NumberedCardList';

export interface CardListProps extends ComponentProps {
  fields?: CompatibleDatasource<CardListFields>;
}
