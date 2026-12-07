'use client';

import type { CSSProperties } from 'react';
import { Image, RichText, Text } from '@sitecore-content-sdk/nextjs';
import { isSafeMediaSource } from '@/design-system/lib/action-target';
import { ContentBlockActionButton, isVisibleAction } from './ContentBlockActionButton';
import { heroButtonClasses, heroButtonVariantClasses } from './hero-image-banner-button-styles';
import type { HeroImageBannerProps } from './hero-image-banner.props';

// Figma's overlay is an effect with literal colour stops, not an exported variable. Each stop is
// --hero-tint at the stop's opacity, so the Adaptive Color can recolour the scrim. Tailwind only
// generates classes it can read, so the gradients stay written out.
const overlayClasses = [
  'pointer-events-none absolute inset-0 -z-10',
  '[background-image:linear-gradient(0deg,color-mix(in_srgb,var(--hero-tint)_80%,transparent)_0%,color-mix(in_srgb,var(--hero-tint)_80%,transparent)_36%,color-mix(in_srgb,var(--hero-tint)_0%,transparent)_80%)]',
  'md:[background-image:linear-gradient(103deg,color-mix(in_srgb,var(--hero-tint)_80%,transparent)_9.12%,color-mix(in_srgb,var(--hero-tint)_80%,transparent)_25.47%,color-mix(in_srgb,var(--hero-tint)_64%,transparent)_58.18%,color-mix(in_srgb,var(--hero-tint)_12%,transparent)_74.53%,color-mix(in_srgb,var(--hero-tint)_0%,transparent)_90.88%)]',
  'md:[.content-alignment-right_&]:[background-image:linear-gradient(257deg,color-mix(in_srgb,var(--hero-tint)_80%,transparent)_9.12%,color-mix(in_srgb,var(--hero-tint)_80%,transparent)_25.47%,color-mix(in_srgb,var(--hero-tint)_64%,transparent)_58.18%,color-mix(in_srgb,var(--hero-tint)_12%,transparent)_74.53%,color-mix(in_srgb,var(--hero-tint)_0%,transparent)_90.88%)]',
].join(' ');

// Figma's scrim colour, used when the datasource has no Adaptive Color.
const DEFAULT_TINT = 'rgb(20 18 14)';

const focalPercent = (value?: number) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 50;

/** V2 Content Block variant; rich text is sanitized by the consuming content adapter. */
export function HeroImageBanner({
  image,
  heading,
  description,
  actions = [],
  textAlignment = 'left',
  headingTag = 'h2',
  focalPoint,
  tint,
  isEditing = false,
  id,
  className = '',
}: HeroImageBannerProps) {
  const hasImage = isSafeMediaSource(image?.value?.src);
  const showImage = hasImage || (isEditing && Boolean(image));
  const showHeading = Boolean(heading && (String(heading.value ?? '').trim() || isEditing));
  const showDescription = Boolean(
    description && (description.value?.replace(/<[^>]*>|&nbsp;|&#160;|\s/gi, '') || isEditing)
  );
  const visibleActions = actions.filter((action) => isVisibleAction(action, isEditing));

  const tintStyle: CSSProperties & { '--hero-tint': string } = {
    '--hero-tint': tint ?? DEFAULT_TINT,
  };

  if (!showImage && !showHeading && !showDescription && !visibleActions.length) return null;

  return (
    <section
      id={id}
      data-content-block="HeroImageBanner"
      className={[
        'relative isolate mx-auto flex min-h-[43.3125rem] w-full min-w-0 max-w-[88rem] items-end bg-ahav2-surface-media-placeholder text-ahav2-text-inverse md:block md:min-h-0',
        textAlignment === 'right' && 'content-alignment-right',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={tintStyle}
    >
      {showImage && (
        <div className="absolute inset-0 -z-20 overflow-hidden" data-hero-image>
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
            loading="eager"
            className="absolute inset-0 size-full object-cover"
            style={{
              objectPosition: `${focalPercent(focalPoint?.x)}% ${focalPercent(focalPoint?.y)}%`,
            }}
          />
        </div>
      )}
      <div className={overlayClasses} aria-hidden="true" data-hero-overlay />
      <div
        className="w-full min-w-0 px-(--ahav2-grid-margin) py-ahav2-inset-lg md:py-ahav2-section-inset-y"
        data-hero-inset
      >
        <div className="mx-auto grid w-full min-w-0 max-w-[88rem] gap-x-(--ahav2-grid-gutter) md:grid-cols-2">
          <div
            className="flex w-full min-w-0 flex-col items-start gap-ahav2-layout-actions-gap md:[.content-alignment-right_&]:col-start-2"
            data-hero-content
          >
            {(showHeading || showDescription) && (
              <div className="flex w-full min-w-0 flex-col gap-ahav2-stack-xs wrap-anywhere text-pretty">
                {showHeading && (
                  <Text
                    field={heading}
                    tag={headingTag}
                    className="m-0 w-full text-ahav2-title-md"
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
            {visibleActions.length > 0 && (
              <div
                className="flex w-full min-w-0 flex-col items-stretch gap-ahav2-stack-sm md:flex-row md:flex-wrap md:items-center"
                data-hero-actions
              >
                {visibleActions.map((action) => {
                  const variant = action.variant ?? 'primary';
                  return (
                    <ContentBlockActionButton
                      key={action.id}
                      action={{ ...action, icon: action.icon ?? 'interface/arrows/chevron-right' }}
                      variant={variant}
                      className={`${heroButtonClasses} ${heroButtonVariantClasses[variant]}`}
                      isEditing={isEditing}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
