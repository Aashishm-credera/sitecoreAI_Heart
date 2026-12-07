import NextLink from 'next/link';
import Image from 'next/image';
import { Image as SitecoreImage, Text } from '@sitecore-content-sdk/nextjs';
import { SubHeadingText } from '@/design-system/atoms/SubHeadingText';
import { AhaIcon } from '@/design-system/design/icons';
import type { DetailPageLinkItem, DetailPageLinksListProps } from './detail-page-links-list.props';
import { cn } from '@/design-system/lib/cn';

const cardsClassName =
  'detail-page-links-list-cards m-0 flex list-none flex-col gap-(--aha-spacing-gap-md) p-0';
const cardClassName = [
  'detail-page-links-list-card group/detail-page-link relative isolate flex w-full min-w-0 items-center',
  'min-h-(--aha-size-lg) gap-(--aha-spacing-gap-5xl) p-(--aha-spacing-inset-lg) rounded-(--aha-radius-lg) no-underline',
  'focus-visible:outline-2 focus-visible:outline-offset-(--aha-space-2)',
  'focus-visible:outline-(--aha-border-focus)',
].join(' ');
const surfaceClassName = [
  'detail-page-links-list-surface pointer-events-none absolute inset-0 -z-10 rounded-[inherit]',
  'bg-linear-to-b from-(--aha-surface-default-primary) to-(--aha-surface-default-secondary)',
  'group-hover/detail-page-link:from-(--aha-surface-default-secondary)',
  'group-hover/detail-page-link:to-(--aha-surface-default-tertiary)',
  'shadow-aha-elevation-low-neutral',
  'group-hover/detail-page-link:shadow-aha-elevation-low-neutral-hover',
].join(' ');
const contentClassName =
  'detail-page-links-list-content flex min-w-0 flex-1 items-center gap-(--aha-spacing-gap-xl)';
const imageClassName = [
  'detail-page-links-list-image relative shrink-0 overflow-hidden rounded-(--aha-radius-xs)',
  'w-(--aha-space-60) h-(--aha-space-48) aspect-5/4',
].join(' ');
const iconClassName = [
  'detail-page-links-list-icon flex shrink-0 items-center justify-center',
  'w-(--aha-space-60) h-(--aha-space-48)',
].join(' ');
const textClassName =
  'detail-page-links-list-text flex min-w-0 flex-1 flex-col gap-(--aha-spacing-gap-xs)';
const cardTitleClassName = [
  'detail-page-links-list-title m-0 whitespace-normal [overflow-wrap:anywhere] text-pretty',
  'text-heading-xs text-(--aha-text-default-tertiary)',
].join(' ');
const descriptionClassName = [
  'detail-page-links-list-description m-0 whitespace-normal [overflow-wrap:anywhere] text-pretty',
  'text-body-sm text-(--aha-text-default-secondary)',
].join(' ');
const chevronClassName =
  'detail-page-links-list-chevron flex shrink-0 items-center text-(--aha-foreground-default-quaternary)';

// The image box is --aha-space-60 by --aha-space-48.
const IMAGE_BOX_WIDTH = 60;
const IMAGE_BOX_HEIGHT = 48;
// Without dimensions the aspect is unknown, so leave room for an image up to 8:3.
const UNKNOWN_ASPECT_IMAGE_WIDTH = 128;

/**
 * object-cover fills the box's height too, so an image wider than 5:4 is drawn wider than the
 * box. A `sizes` of the box width alone picks a source too short to fill it, which is blurry.
 */
const imageSizes = (width: number, height: number, hasDimensions: boolean) =>
  `${
    hasDimensions
      ? Math.ceil(Math.max(IMAGE_BOX_WIDTH, (IMAGE_BOX_HEIGHT * width) / height))
      : UNKNOWN_ASPECT_IMAGE_WIDTH
  }px`;

function CardContent({ item, isEditing }: { item: DetailPageLinkItem; isEditing: boolean }) {
  const width = Number(item.image?.value.width);
  const height = Number(item.image?.value.height);
  const hasDimensions =
    Number.isFinite(width) && width > 0 && Number.isFinite(height) && height > 0;
  return (
    <>
      <span className={surfaceClassName} aria-hidden="true" />
      <div className={contentClassName}>
        {isEditing && item.image ? (
          <div className={imageClassName}>
            <SitecoreImage field={item.image} className="block h-full w-full object-cover" />
          </div>
        ) : (
          item.image?.value.src && (
            <div className={imageClassName}>
              <Image
                src={item.image.value.src}
                alt={item.image.value.alt}
                {...(hasDimensions ? { width, height } : { fill: true })}
                sizes={imageSizes(width, height, hasDimensions)}
                className="block h-full w-full object-cover"
              />
            </div>
          )
        )}
        {!item.image && item.icon && (
          <span className={iconClassName} aria-hidden="true">
            <AhaIcon name={item.icon} size="xl" color="brand-secondary" />
          </span>
        )}
        <div className={textClassName}>
          <Text tag="h4" field={item.title} className={cardTitleClassName} />
          {item.description && (item.description.value || isEditing) && (
            <Text tag="div" field={item.description} className={descriptionClassName} />
          )}
        </div>
      </div>
      <span className={chevronClassName} aria-hidden="true">
        <AhaIcon name="interface/arrows/chevron-right" size="md" aria-hidden />
      </span>
    </>
  );
}

/** In Page Builder the cards are not links, so clicking a field edits it instead of navigating. */
export function DetailPageLinksList({
  id,
  className,
  heading,
  cards,
  isEditing = false,
}: DetailPageLinksListProps) {
  const renderedCards = cards.flatMap((item) => {
    const href = item.link?.value.href;
    const safeHref = href && /^(?:https?:|mailto:|tel:|[^:]*$)/i.test(href) ? href : undefined;
    if (!safeHref && !isEditing) return [];
    const target = item.link?.value.target;
    const content = <CardContent item={item} isEditing={isEditing} />;
    return [
      <li key={item.id} className="min-w-0">
        {safeHref && !isEditing ? (
          <NextLink
            href={safeHref}
            target={target}
            rel={target === '_blank' ? 'noopener noreferrer' : undefined}
            aria-label={item.ariaLabel}
            className={cardClassName}
          >
            {content}
          </NextLink>
        ) : (
          <div className={cardClassName}>{content}</div>
        )}
        {isEditing && !safeHref && <span className="is-empty-hint">Select a Page Item</span>}
      </li>,
    ];
  });
  if (!renderedCards.length && !isEditing) return null;
  return (
    <section id={id} className={cn('detail-page-links-list w-full min-w-0', className)}>
      <SubHeadingText
        SubHeadingField={heading}
        isEditing={isEditing}
        className="detail-page-links-list-heading mb-(--aha-spacing-inset-md) pb-0!"
      />
      <ul className={cardsClassName}>{renderedCards}</ul>
    </section>
  );
}
