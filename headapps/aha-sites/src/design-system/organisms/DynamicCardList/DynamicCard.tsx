'use client';

import { useId } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { AhaIcon } from '@/design-system/design/icons';
import type { DynamicCardFieldTextProps, DynamicCardProps } from './dynamic-card-list.props';
import { activateDynamicCard } from './dynamic-card-action';
import {
  getDynamicCardAction,
  getDynamicCardLabel,
  getDynamicCardPresentation,
  hasExternalLabelArrow,
} from './dynamic-card-presentation';

// Reuse the live Simple Card surface/effect tokens; the dynamic variant has smaller typography.
const SURFACE =
  'relative isolate grid w-full min-w-0 content-start items-start gap-ahav2-layout-card-media-gap rounded-ahav2-lg bg-[linear-gradient(180deg,var(--color-ahav2-card-bg-gradient-start)_65%,var(--color-ahav2-card-bg-gradient-end)_88%)] text-left text-pretty text-ahav2-text-primary shadow-ahav2-card-inner enabled:cursor-pointer enabled:hover:shadow-ahav2-card-hover enabled:active:shadow-ahav2-card-inner focus-visible:shadow-ahav2-card-focus focus-visible:outline-(length:--ahav2-stroke-md) focus-visible:outline-offset-(--ahav2-stroke-md) focus-visible:outline-transparent';

function FieldText({ field, isPageEditing }: DynamicCardFieldTextProps) {
  return field && (field.value || isPageEditing) ? <Text field={field} /> : null;
}

export function DynamicCard({
  card,
  layout = { style: 'content', columns: 3 },
  isPageEditing = false,
  onVideoRequest,
}: DynamicCardProps) {
  const titleId = useId();
  const externalId = useId();
  const labelId = useId();
  const bodyId = useId();
  const metadataId = useId();
  const presentation = getDynamicCardPresentation(card.source);
  const action = getDynamicCardAction(card);
  const isVideo = presentation === 5;
  const listing = layout.style === 'event-finder-news-listing';
  const horizontal = layout.style === 'horizontal';
  const imageRight = horizontal && layout.imagePosition === 'right';
  // The populated S content examples use 16px copy; compact S listings and M/L/XL use 14px.
  // Figma's 1.4 line-height is an effect of its text style, absent from the V2 variable export.
  const bodyClass = horizontal
    ? 'text-ahav2-body-md text-(length:--ahav2-font-size-16) leading-[1.4]'
    : listing
      ? 'text-ahav2-body-sm leading-[1.4]'
      : 'text-ahav2-body-sm text-(length:--ahav2-font-size-16) leading-[1.4] md:text-(length:--ahav2-type-body-sm-font-size)';
  const metadataClass = listing
    ? 'text-ahav2-body-sm-bold leading-[1.4]'
    : 'text-ahav2-body-sm-bold text-(length:--ahav2-font-size-16) leading-[1.4] md:text-(length:--ahav2-type-body-sm-font-size)';
  const label = card.LabelField ?? { value: getDynamicCardLabel(card) ?? '' };
  const externalDescription = card.isExternalDomain
    ? card.ExternalDomainDescriptionField
    : undefined;
  const hasExternalDescription = Boolean(externalDescription?.value?.trim());
  const enabled = Boolean(action || (isVideo && onVideoRequest));

  const metadata = (() => {
    switch (presentation) {
      case 2: {
        const hasDate = Boolean(card.PublicationDateField?.value);
        const hasReadingTime = Boolean(card.ReadingTimeField?.value);
        return hasDate || hasReadingTime ? (
          <span>
            <FieldText field={card.PublicationDateField} isPageEditing={isPageEditing} />
            {hasDate && hasReadingTime && ' · '}
            <FieldText field={card.ReadingTimeField} isPageEditing={isPageEditing} />
          </span>
        ) : null;
      }
      case 3:
        return (
          card.UpdatedDateField && (
            <FieldText field={card.UpdatedDateField} isPageEditing={isPageEditing} />
          )
        );
      case 4:
        return card.EventDateTimeField || card.EventLocationField ? (
          <>
            <span>
              <FieldText field={card.EventDateTimeField} isPageEditing={isPageEditing} />
            </span>
            <span>
              <FieldText field={card.EventLocationField} isPageEditing={isPageEditing} />
            </span>
          </>
        ) : null;
      case 5:
      case 6:
        return (
          card.DurationField && (
            <FieldText field={card.DurationField} isPageEditing={isPageEditing} />
          )
        );
      default:
        return null;
    }
  })();

  const badge = (
    <span className="inline-flex min-w-0 max-w-full items-center gap-ahav2-stack-xs self-start rounded-ahav2-sm border-(length:--ahav2-border-default) border-ahav2-label-border-subtle bg-ahav2-label-bg-white p-ahav2-inset-xs text-ahav2-label-sm text-ahav2-label-text-white">
      <span className="min-w-0 wrap-anywhere whitespace-normal">
        <Text field={label} />
      </span>
      {hasExternalLabelArrow(card.source) && (
        <AhaIcon
          name="interface/general/link-external-01"
          aria-hidden="true"
          className="size-(--ahav2-scale-12)"
        />
      )}
    </span>
  );

  return (
    <button
      type="button"
      disabled={!enabled || isPageEditing}
      aria-labelledby={titleId}
      aria-describedby={
        [
          label.value ? labelId : undefined,
          card.DescriptionField?.value ? bodyId : undefined,
          metadata ? metadataId : undefined,
          hasExternalDescription ? externalId : undefined,
        ]
          .filter(Boolean)
          .join(' ') || undefined
      }
      aria-haspopup={isVideo || (action && 'modalId' in action) ? 'dialog' : undefined}
      data-presentation={presentation ?? undefined}
      data-card-id={card.id}
      className={`${SURFACE} ${listing ? 'grid-cols-[minmax(0,1fr)_auto] gap-x-ahav2-stack-md p-ahav2-container-compact md:grid-cols-1 md:p-ahav2-container-standard' : 'grid-cols-1 p-ahav2-container-standard'} ${horizontal ? (imageRight ? 'md:grid-cols-[minmax(0,1fr)_auto]' : 'md:grid-cols-[auto_minmax(0,1fr)]') : ''}`}
      onClick={() => {
        if (isVideo && onVideoRequest) {
          onVideoRequest(card);
        } else if (action) activateDynamicCard(action);
      }}
    >
      <span
        data-card-media
        className={`relative block overflow-hidden rounded-ahav2-lg bg-ahav2-surface-media-placeholder [&_img]:size-full [&_img]:object-cover ${listing ? 'col-start-2 row-start-1 size-(--ahav2-scale-80) md:col-start-1 md:row-auto md:aspect-ahav2-4-3 md:h-auto md:w-full' : 'aspect-ahav2-4-3 w-full'} ${horizontal ? `md:row-start-1 md:w-65 ${imageRight ? 'md:col-start-2' : 'md:col-start-1'}` : ''}`}
      >
        {card.image}
        {isVideo && (
          <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
            <span className="flex size-(--ahav2-scale-56) items-center justify-center rounded-ahav2-full bg-ahav2-button-play-bg-white backdrop-blur-sm">
              <AhaIcon
                name="interface/media-devices/play"
                aria-hidden="true"
                className="size-(--ahav2-scale-24) text-ahav2-text-inverse"
              />
            </span>
          </span>
        )}
        <span
          id={labelId}
          className={`absolute inset-x-ahav2-inset-xs top-ahav2-inset-xs flex ${listing ? 'hidden md:flex' : ''}`}
        >
          {badge}
        </span>
      </span>
      <span
        className={`flex min-w-0 flex-col gap-ahav2-stack-md ${listing ? 'col-start-1 row-start-1 md:row-start-2' : ''} ${horizontal ? `md:row-start-1 md:self-stretch md:justify-between ${imageRight ? 'md:col-start-1' : 'md:col-start-2'}` : ''}`}
      >
        {listing && <span className="-mb-ahav2-stack-2xs flex md:hidden">{badge}</span>}
        <span className="flex min-w-0 flex-col gap-ahav2-stack-xs wrap-anywhere whitespace-normal">
          <span
            id={titleId}
            className={
              horizontal
                ? 'text-ahav2-header-sm leading-(--ahav2-font-line-height-130)'
                : 'text-ahav2-header-xs leading-[1.4]'
            }
          >
            <Text field={card.TitleField} />
          </span>
          {card.DescriptionField && (
            <span id={bodyId} data-card-description className={bodyClass}>
              <Text field={card.DescriptionField} />
            </span>
          )}
        </span>
        {metadata && (
          <span
            id={metadataId}
            data-card-metadata
            className={`flex min-w-0 flex-col gap-ahav2-stack-2xs wrap-anywhere whitespace-normal text-ahav2-text-secondary ${metadataClass}`}
          >
            {metadata}
          </span>
        )}
      </span>
      {hasExternalDescription && (
        <span id={externalId} className="sr-only">
          <Text field={externalDescription} />
        </span>
      )}
    </button>
  );
}
