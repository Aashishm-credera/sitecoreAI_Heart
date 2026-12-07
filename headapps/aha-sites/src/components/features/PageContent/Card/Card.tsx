import { JSX } from 'react';
import { NextImage, Text, type LinkField } from '@sitecore-content-sdk/nextjs';
import { toAdaptiveColor } from '@/components/foundation/color/adaptive-color-field';
import { getIconName } from '@/components/foundation/icon/icon-field';
import { getFocalPointStyle, getImageAlt } from '@/components/foundation/image/image-field';
import { getLinkDestination, isExternalLink } from '@/components/foundation/link/link-field';
import { hasFieldValue } from '@/components/foundation/link/page-link';
import type { ActionTarget } from '@/design-system/atoms/BaseActionLink';
import { resolveIconName } from '@/design-system/design/icons';
import { safeActionTarget } from '@/design-system/lib/action-target';
import {
  Card as CardUI,
  HeroCard as HeroCardUI,
  IconCard as IconCardUI,
} from '@/design-system/molecules/Card';
import { getDatasource, getFieldValue } from '@/lib/component-props';
import type { CardFields, CardProps, CardVariant } from './card.props';

/**
 * A General Link's href, querystring, anchor and target as the card's action target. Undefined
 * when the link has no destination or would run script.
 */
const toActionTarget = (link: LinkField | undefined): ActionTarget | undefined =>
  safeActionTarget(getLinkDestination(link?.value));

/** Title and Description as editable text. Empty fields still render in Page Builder. */
const toText = (datasource: CardFields, isEditing: boolean) => {
  const title = getFieldValue(datasource.Title);
  const description = getFieldValue(datasource.Description);
  return {
    hasTitle: hasFieldValue(title),
    title: <Text field={title ?? { value: '' }} />,
    description: isEditing || hasFieldValue(description) ? <Text field={description} /> : undefined,
  };
};

/** The card photo, cropped around the author's focal point. */
const toImage = (datasource: CardFields, isEditing: boolean) => {
  const image = getFieldValue(datasource.Image);
  return isEditing || hasFieldValue(image) ? (
    <NextImage
      field={image}
      alt={getImageAlt(image)}
      fill
      style={getFocalPointStyle(
        getFieldValue(datasource.FocalPointX),
        getFieldValue(datasource.FocalPointY)
      )}
    />
  ) : undefined;
};

// The root carries the rendering's id and author styles, with no wrapper, so containers that
// style their direct children (the Global Navigation drawer spaces its cards) reach the card.
const toRootProps = ({ params }: CardProps) => ({
  id: params.RenderingIdentifier || undefined,
  className: params.styles?.trim() || undefined,
});

// A linked card is one control; without a link it is informational and takes Card Fill Color.
const renderDefaultCard = (
  datasource: CardFields,
  props: CardProps,
  isEditing: boolean
): JSX.Element | null => {
  const { hasTitle, title, description } = toText(datasource, isEditing);
  if (!isEditing && !hasTitle) return null;

  const linkField = getFieldValue(datasource.Link);

  return (
    <CardUI
      {...toRootProps(props)}
      title={title}
      description={description}
      image={toImage(datasource, isEditing)}
      link={toActionTarget(linkField)}
      isExternal={isExternalLink(linkField?.value)}
    />
  );
};

const renderIconCard = (
  datasource: CardFields,
  props: CardProps,
  isEditing: boolean
): JSX.Element | null => {
  const { hasTitle, title, description } = toText(datasource, isEditing);
  if (!isEditing && !hasTitle) return null;

  return (
    <IconCardUI
      {...toRootProps(props)}
      title={title}
      description={description}
      icon={resolveIconName(getIconName(getFieldValue(datasource.Icon)), null)}
    />
  );
};

// An image card that is one link, its photo tinted towards the Adaptive Color.
const renderHeroCard = (
  datasource: CardFields,
  props: CardProps,
  isEditing: boolean
): JSX.Element | null => {
  const { hasTitle, title, description } = toText(datasource, isEditing);
  const link = toActionTarget(getFieldValue(datasource.Link));

  // The whole card is one link, so a published card needs a title and a destination.
  if (!isEditing && (!hasTitle || !link)) {
    return null;
  }

  return (
    <HeroCardUI
      {...toRootProps(props)}
      title={title}
      description={description}
      image={toImage(datasource, isEditing) ?? null}
      // Page Builder keeps a card without a destination so its fields stay editable.
      link={link ?? { href: '#' }}
      tint={toAdaptiveColor(getFieldValue(datasource.AdaptiveColor))}
    />
  );
};

const renderCard = (props: CardProps, variant: CardVariant): JSX.Element | null => {
  const isEditing = props.page.mode.isEditing;
  const datasource = getDatasource(props.fields);

  // No datasource: nothing on the published page, a hint in Page Builder.
  if (!datasource || Object.keys(datasource).length === 0) {
    return isEditing ? <span className="is-empty-hint">Missing Card Datasource</span> : null;
  }

  switch (variant) {
    case 'HeroCard':
      return renderHeroCard(datasource, props, isEditing);
    case 'IconCard':
      return renderIconCard(datasource, props, isEditing);
    case 'Default':
      return renderDefaultCard(datasource, props, isEditing);
  }
};

export const Default = (props: CardProps): JSX.Element | null => renderCard(props, 'Default');

export const HeroCard = (props: CardProps): JSX.Element | null => renderCard(props, 'HeroCard');

export const IconCard = (props: CardProps): JSX.Element | null => renderCard(props, 'IconCard');
