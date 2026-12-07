import type { ReactNode } from 'react';
import type { Field, LinkField, RichTextField } from '@sitecore-content-sdk/nextjs';
import type { ActionTarget } from '@/design-system/atoms/BaseActionLink';
import type { IconName } from '@/design-system/design/icons';

/** The Card List designs. `NumberedCardList` presents its cards as an ordered sequence. */
export type CardListUIVariant = 'Default' | 'HeroCardList' | 'IconCardList' | 'NumberedCardList';

/** The Card molecule every card in the list renders as. */
export type CardListCardDesign = 'Default' | 'HeroCard' | 'IconCard' | 'NumberedCard';

/**
 * One card in the list. Fields are passed whole (value and editing metadata) so they render with
 * Content SDK field components and stay editable in Page Builder. The rendering has already
 * dropped cards with too little to publish, and empty fields are `null` on the published page.
 */
export interface CardListCardUIProps {
  id: string;
  /** Always set, so Page Builder can edit an empty title. */
  TitleField: Field<string>;
  DescriptionField?: Field<string> | null;
  /**
   * The card's media: the rendering passes the SDK's `NextImage` so it stays editable, stories pass
   * a plain `<img>`. Unset when the card has no image on the published page.
   */
  image?: ReactNode;
  /** Already checked: undefined when the link has no destination or would run script. */
  link?: ActionTarget;
  /** Shows the external link marker on a Default card. */
  isExternal?: boolean;
  /** Hero Card only: a validated hex colour the photo darkens towards. */
  tint?: string;
  /** Icon Card only: a registry icon, or `null` for none. */
  icon?: IconName | null;
}

/** The model the Card List UI component receives. */
export interface CardListUIProps {
  /** Rendering Identifier, used as the element id. */
  id?: string;
  /** Rendering styles (params.styles). */
  className?: string;
  variant: CardListUIVariant;
  /** Decided by the list, never by the card's own variant. */
  cardDesign: CardListCardDesign;
  /** Sanitized to text plus `<sup>`/`<sub>` on the published page; raw while editing. */
  HeadingField?: RichTextField | null;
  /** Sanitized to paragraphs, lists and safe inline links. */
  DescriptionField?: RichTextField | null;
  /** The list's call to action. */
  LinkField?: LinkField | null;
  Cards: CardListCardUIProps[];
  isPageEditing?: boolean;
}
