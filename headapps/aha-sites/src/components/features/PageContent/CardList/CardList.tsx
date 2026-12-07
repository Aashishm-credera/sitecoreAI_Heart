import type { JSX } from 'react';
import { NextImage } from '@sitecore-content-sdk/nextjs';
import { toAdaptiveColor } from '@/components/foundation/color/adaptive-color-field';
import { sanitizeHeadingHtml } from '@/components/foundation/heading/heading-field';
import { getIconName } from '@/components/foundation/icon/icon-field';
import { getFocalPointStyle, getImageAlt } from '@/components/foundation/image/image-field';
import { getLinkDestination, isExternalLink } from '@/components/foundation/link/link-field';
import { hasFieldValue } from '@/components/foundation/link/page-link';
import {
  isDescriptionEmpty,
  sanitizeDescriptionHtml,
} from '@/components/foundation/rich-text/description-field';
import { isSafeButtonHref } from '@/design-system/atoms/BaseButton/link-utils';
import { resolveIconName } from '@/design-system/design/icons';
import { safeActionTarget } from '@/design-system/lib/action-target';
import {
  CardList as CardListUI,
  type CardListCardDesign,
  type CardListCardUIProps,
  type CardListUIProps,
} from '@/design-system/organisms/CardList';
import { getDatasource, getFieldValue } from '@/lib/component-props';
import type { CardListItemFields, CardListProps, CardListVariant } from './card-list.props';

const CARD_DESIGN: Record<CardListVariant, CardListCardDesign> = {
  Default: 'Default',
  HeroCardList: 'HeroCard',
  IconCardList: 'IconCard',
  NumberedCardList: 'NumberedCard',
};

/** Page Builder gets every field, empty or not, so authors can edit it inline. */
const keepIf = <T,>(field: T | undefined, hasValue: boolean, isEditing: boolean): T | null =>
  hasValue || isEditing ? (field ?? null) : null;

/**
 * A Card child item for the UI component, or nothing when it has too little to publish. Every
 * design needs a title; a Hero Card is one link, so it also needs a destination. Page Builder
 * keeps every card so authors can fill in the empty ones.
 */
const toCardUIProps = (
  item: CardListItemFields,
  design: CardListCardDesign,
  isEditing: boolean
): CardListCardUIProps[] => {
  const title = getFieldValue(item.Title) ?? undefined;
  const linkField = getFieldValue(item.Link) ?? undefined;
  const link = safeActionTarget(getLinkDestination(linkField?.value));

  if (!isEditing && (!hasFieldValue(title) || (design === 'HeroCard' && !link))) return [];

  const description = getFieldValue(item.Description) ?? undefined;
  const image = getFieldValue(item.Image) ?? undefined;

  return [
    {
      id: item.id,
      TitleField: title ?? { value: '' },
      DescriptionField: keepIf(description, hasFieldValue(description), isEditing),
      image:
        isEditing || hasFieldValue(image) ? (
          <NextImage
            field={image}
            alt={getImageAlt(image)}
            fill
            style={getFocalPointStyle(
              getFieldValue(item.FocalPointX),
              getFieldValue(item.FocalPointY)
            )}
          />
        ) : undefined,
      link,
      isExternal: isExternalLink(linkField?.value),
      tint: design === 'HeroCard' ? toAdaptiveColor(getFieldValue(item.AdaptiveColor)) : undefined,
      icon:
        design === 'IconCard'
          ? resolveIconName(getIconName(getFieldValue(item.Icon)), null)
          : undefined,
    },
  ];
};

/**
 * The UI model, or `null` when there is nothing to publish. Fields are passed whole rather than
 * as markup so the UI component can keep Page Builder editing metadata.
 */
const toCardListUIProps = (
  { fields, params, page }: CardListProps,
  variant: CardListVariant
): CardListUIProps | null => {
  const isEditing = page.mode.isEditing;
  const datasource = getDatasource(fields);
  if (!datasource) return null;

  const cardDesign = CARD_DESIGN[variant];
  const cards = (datasource.children?.results ?? []).flatMap((item) =>
    item?.id ? toCardUIProps(item, cardDesign, isEditing) : []
  );

  const heading = getFieldValue(datasource.Heading) ?? undefined;
  const sanitizedHeading = sanitizeHeadingHtml(heading?.value);
  const description = getFieldValue(datasource.Description) ?? undefined;
  const sanitizedDescription = sanitizeDescriptionHtml(description?.value);
  const link = getFieldValue(datasource.Link) ?? undefined;

  const hasHeading = Boolean(sanitizedHeading);
  const hasDescription = !isDescriptionEmpty(sanitizedDescription);
  const href = link?.value?.href?.trim();
  const hasLink = Boolean(href && isSafeButtonHref(href));

  if (!isEditing && !hasHeading && !hasDescription && !hasLink && cards.length === 0) {
    return null;
  }

  return {
    id: params.RenderingIdentifier || undefined,
    className: params.styles?.trim() || undefined,
    variant,
    cardDesign,
    HeadingField: keepIf(
      // Page Builder needs the raw field and its editing metadata.
      heading && (isEditing ? heading : { ...heading, value: sanitizedHeading }),
      hasHeading,
      isEditing
    ),
    DescriptionField: keepIf(
      description && { ...description, value: sanitizedDescription },
      hasDescription,
      isEditing
    ),
    LinkField: keepIf(link, hasLink, isEditing),
    Cards: cards,
    isPageEditing: isEditing,
  };
};

const renderCardList = (props: CardListProps, variant: CardListVariant): JSX.Element | null => {
  const isEditing = props.page.mode.isEditing;
  const datasource = getDatasource(props.fields);

  if (!datasource || Object.keys(datasource).length === 0) {
    return isEditing ? <span className="is-empty-hint">Missing Card List Datasource</span> : null;
  }

  const uiProps = toCardListUIProps(props, variant);
  if (!uiProps) return null;

  return (
    <>
      <CardListUI {...uiProps} />
      {isEditing && uiProps.Cards.length === 0 && (
        <span className="is-empty-hint">Add a Card item to the Card List</span>
      )}
    </>
  );
};

export const Default = (props: CardListProps): JSX.Element | null =>
  renderCardList(props, 'Default');

export const HeroCardList = (props: CardListProps): JSX.Element | null =>
  renderCardList(props, 'HeroCardList');

export const IconCardList = (props: CardListProps): JSX.Element | null =>
  renderCardList(props, 'IconCardList');

export const NumberedCardList = (props: CardListProps): JSX.Element | null =>
  renderCardList(props, 'NumberedCardList');
