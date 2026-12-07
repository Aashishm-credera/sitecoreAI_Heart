'use client';

import type { CSSProperties } from 'react';
import { Image, RichText, Text } from '@sitecore-content-sdk/nextjs';
import { isSafeMediaSource } from '@/design-system/lib/action-target';
import { ContentBlockActionButton, isVisibleAction } from './ContentBlockActionButton';
import { heroButtonClasses, heroButtonVariantClasses } from './hero-image-banner-button-styles';
import type { ImageBannerProps } from './image-banner.props';

// Figma's overlay is an effect with literal colour stops, not an exported variable. Each stop is
// --image-banner-tint at the stop's opacity, so the Adaptive Color can recolour the scrim. Tailwind only
// generates classes it can read, so the gradients stay written out.
const overlayClasses = [
  'pointer-events-none absolute inset-0 -z-10 rounded-[inherit]',
  '[background-image:linear-gradient(0deg,var(--image-banner-tint)_0%,color-mix(in_srgb,var(--image-banner-tint)_80%,transparent)_43.47%,transparent_57.95%)]',
  'md:[background-image:linear-gradient(90deg,var(--image-banner-tint)_0%,color-mix(in_srgb,var(--image-banner-tint)_80%,transparent)_44.15%,transparent_58.87%)]',
  'md:[.content-alignment-right_&]:[background-image:linear-gradient(270deg,var(--image-banner-tint)_0%,color-mix(in_srgb,var(--image-banner-tint)_80%,transparent)_52.66%,transparent_70.22%)]',
].join(' ');

// Figma's scrim colour, used when the datasource has no Adaptive Color.
const DEFAULT_TINT = '#615647';

const focalPercent = (value?: number) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 50;

/** V2 Content Block variant; rich text is sanitized by the consuming content adapter. */
export function ImageBanner({
  image,
  heading,
  description,
  action,
  textAlignment = 'left',
  headingTag = 'h2',
  focalPoint,
  tint,
  isEditing = false,
  id,
  className = '',
}: ImageBannerProps) {
  const hasImage = isSafeMediaSource(image?.value?.src);
  const showImage = hasImage || (isEditing && Boolean(image));
  const showHeading = Boolean(heading && (String(heading.value ?? '').trim() || isEditing));
  const showDescription = Boolean(
    description && (description.value?.replace(/<[^>]*>|&nbsp;|&#160;|\s/gi, '') || isEditing)
  );
  const visibleAction = action && isVisibleAction(action, isEditing) ? action : undefined;

  const tintStyle: CSSProperties & { '--image-banner-tint': string } = {
    '--image-banner-tint': tint ?? DEFAULT_TINT,
  };

  if (!showImage && !showHeading && !showDescription && !visibleAction) return null;

  return (
    <section
      id={id}
      data-content-block="ImageBanner"
      className={[
        'relative isolate mx-auto flex min-h-[25.9375rem] w-full min-w-0 max-w-[88rem] items-end rounded-ahav2-lg bg-ahav2-surface-media-placeholder text-ahav2-text-inverse md:grid md:min-h-0 md:grid-cols-2',
        textAlignment === 'right' && 'content-alignment-right',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={tintStyle}
    >
      {showImage && (
        <div
          className="absolute inset-0 -z-20 overflow-hidden rounded-[inherit]"
          data-image-banner-image
        >
          <Image
            field={{
              ...image,
              value: {
                src: hasImage ? image?.value?.src : '',
                alt: typeof image?.value?.alt === 'string' ? image.value.alt : '',
                width: image?.value?.width,
                height: image?.value?.height,
              },
            }}
            alt={typeof image?.value?.alt === 'string' ? image.value.alt : ''}
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
            style={{
              objectPosition: `${focalPercent(focalPoint?.x)}% ${focalPercent(focalPoint?.y)}%`,
            }}
          />
        </div>
      )}
      <div className={overlayClasses} aria-hidden="true" data-image-banner-overlay />
      <div
        className="w-full min-w-0 p-ahav2-container-feature md:[.content-alignment-right_&]:col-start-2"
        data-image-banner-inset
      >
        <div className="w-full min-w-0">
          <div
            className="flex w-full min-w-0 flex-col items-start gap-ahav2-stack-lg"
            data-image-banner-content
          >
            {(showHeading || showDescription) && (
              <div className="flex w-full min-w-0 flex-col gap-ahav2-stack-xs wrap-anywhere text-pretty">
                {showHeading && (
                  <Text
                    field={heading}
                    tag={headingTag}
                    className="m-0 w-full text-ahav2-header-md"
                  />
                )}
                {showDescription && (
                  <RichText
                    field={description}
                    tag="div"
                    className="w-full min-w-0 text-ahav2-body-md [&_p]:m-0 [&_p+p]:mt-ahav2-stack-sm [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:ps-ahav2-inset-xl [&_ol]:ps-ahav2-inset-xl [&_a]:text-inherit [&_a]:underline [&_a]:focus-visible:outline-2 [&_a]:focus-visible:outline-offset-2 [&_a]:focus-visible:outline-ahav2-text-inverse"
                  />
                )}
              </div>
            )}
            {visibleAction && (
              <div className="flex w-full min-w-0 items-start" data-image-banner-actions>
                <ContentBlockActionButton
                  action={visibleAction}
                  variant={visibleAction.variant ?? 'secondary'}
                  className={`${heroButtonClasses} w-fit! max-w-full ${heroButtonVariantClasses[visibleAction.variant ?? 'secondary']}`}
                  isEditing={isEditing}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
