'use client';

import { Image, RichText, Text } from '@sitecore-content-sdk/nextjs';
import { BaseImage } from '@/design-system/atoms/BaseImage';
import { isSafeMediaSource } from '@/design-system/lib/action-target';
import { cn } from '@/design-system/lib/cn';
import { ContentBlockActionButton, isVisibleAction } from './ContentBlockActionButton';
import { defaultButtonClasses, defaultButtonVariantClasses } from './default-button-styles';
import type { DefaultProps } from './default.props';

// Page Builder applies a changed Style by swapping its class on the root without re-rendering,
// so layout and colour key off these classes (they match the Sitecore Style values) rather than
// off the props, which only add the class for Storybook and other consumers.
const IMAGE_RIGHT_CLASS = 'content-alignment-left';

const backgroundClasses = {
  primary: undefined,
  secondary: 'content-block-background-color-grey',
  tertiary: 'content-block-background-color-tertiary',
} satisfies Record<NonNullable<DefaultProps['background']>, string | undefined>;

const rootBackgroundClasses = [
  'bg-ahav2-surface-canvas-default',
  '[&.content-block-background-color-grey]:bg-ahav2-surface-canvas-subtle',
  '[&.content-block-background-color-tertiary]:bg-ahav2-surface-canvas-muted',
].join(' ');

const columnClasses = 'flex w-full min-w-0 flex-col items-start';

// Keep rich-text formatting local so the legacy DescriptionText typography cannot override V2.
const descriptionClasses = [
  'w-full min-w-0 max-w-full wrap-anywhere whitespace-normal text-pretty text-ahav2-body-lg text-ahav2-text-primary',
  '[&_:where(p,ul,ol)]:m-0 [&_:where(p,ul,ol)+:where(p,ul,ol)]:mt-ahav2-stack-md',
  '[&_:where(ul,ol)]:ps-ahav2-inset-3xl [&_:where(ul,ol)]:list-outside',
  '[&_ul]:list-disc [&_ol]:ps-ahav2-none [&_ol]:list-decimal',
  '[&_li]:list-item [&_li]:ps-ahav2-inset-2xs [&_li+li]:mt-ahav2-stack-xs',
  '[&_li>:where(ul,ol)]:mt-ahav2-stack-xs [&_li::marker]:text-inherit [&_li::marker]:[font:inherit]',
  // Preserve the shared description renderer's numbered badges and native accessible counter.
  '[&_ol>li]:relative [&_ol>li]:ps-[calc(1lh+var(--spacing-ahav2-inline-xs))]',
  "[&_ol>li::marker]:content-[''] [&_ol>li]:before:content-[counter(list-item)/'']",
  '[&_ol>li]:before:absolute [&_ol>li]:before:[inset-block-start:0] [&_ol>li]:before:start-0',
  '[&_ol>li]:before:inline-flex [&_ol>li]:before:items-center [&_ol>li]:before:justify-center',
  '[&_ol>li]:before:box-border [&_ol>li]:before:[inline-size:1lh] [&_ol>li]:before:[block-size:1lh]',
  '[&_ol>li]:before:rounded-ahav2-full [&_ol>li]:before:bg-ahav2-surface-canvas-muted',
  '[&_ol>li]:before:text-ahav2-text-primary [&_ol>li]:before:[font:inherit]',
  '[&_a[href]]:rounded-ahav2-xs [&_a[href]]:text-ahav2-button-link-text',
  '[&_a[href]]:underline [&_a[href]]:underline-offset-[0.15em] [&_a[href]]:box-decoration-clone',
  '[&_a[href]]:focus-visible:outline-2 [&_a[href]]:focus-visible:outline-offset-2',
  '[&_a[href]]:focus-visible:outline-ahav2-button-focus-ring forced-colors:[&_a[href]]:focus-visible:outline-[Highlight]',
].join(' ');

/** Default Content Block variant (media and content). Image always precedes copy on small screens. */
export function Default({
  image,
  heading,
  description,
  actions = [],
  imagePosition = 'left',
  background = 'primary',
  headingTag = 'h2',
  focalPoint,
  isEditing = false,
  id,
  className,
}: DefaultProps) {
  const hasImage = isSafeMediaSource(image?.value?.src);
  const showImage = hasImage || (isEditing && Boolean(image));
  const showHeading = Boolean(heading && (String(heading.value ?? '').trim() || isEditing));
  const showDescription = Boolean(
    description && (description.value?.replace(/<[^>]*>|&nbsp;|&#160;|\s/gi, '') || isEditing)
  );
  const visibleActions = actions.filter((action) => isVisibleAction(action, isEditing));
  const showContent = showHeading || showDescription || visibleActions.length > 0;

  if (!showImage && !showContent) return null;

  return (
    <section
      id={id}
      data-media-content="Default"
      data-has-media={Boolean(showImage)}
      data-has-content={Boolean(showContent)}
      className={cn(
        'mx-auto box-border w-full min-w-0 max-w-[88rem] rounded-ahav2-lg',
        'px-ahav2-container-block-x py-ahav2-container-block-y',
        rootBackgroundClasses,
        imagePosition === 'right' && IMAGE_RIGHT_CLASS,
        backgroundClasses[background],
        className
      )}
    >
      <div
        className={cn(
          'grid min-w-0 items-center gap-ahav2-layout-media-gap',
          showImage &&
            showContent &&
            'lg:grid-cols-[30rem_minmax(0,1fr)] lg:[.content-alignment-left_&]:grid-cols-[minmax(0,1fr)_30rem]'
        )}
      >
        {showImage && (
          <BaseImage
            className={cn(
              'm-0 min-w-0 lg:max-w-[30rem] gap-ahav2-none [&>div]:aspect-ahav2-4-3 [&>div]:rounded-ahav2-lg',
              '[&>div_img]:absolute [&>div_img]:inset-0 [&>div_img]:size-full [&>div_img]:object-cover',
              'lg:[.content-alignment-left_&]:order-last'
            )}
            image={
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
                style={
                  focalPoint ? { objectPosition: `${focalPoint.x}% ${focalPoint.y}%` } : undefined
                }
              />
            }
          />
        )}
        {showContent && (
          <div className={`${columnClasses} gap-ahav2-layout-actions-gap`}>
            {(showHeading || showDescription) && (
              <div className={`${columnClasses} gap-ahav2-stack-xs`}>
                {showHeading && (
                  <Text
                    field={heading}
                    tag={headingTag}
                    className="m-0 w-full wrap-anywhere text-pretty text-ahav2-header-lg text-ahav2-text-primary"
                  />
                )}
                {showDescription && (
                  <RichText
                    field={description}
                    tag="div"
                    data-class-change
                    className={descriptionClasses}
                  />
                )}
              </div>
            )}
            {visibleActions.length > 0 && (
              <div className="flex w-full min-w-0 flex-col items-stretch gap-ahav2-inline-sm md:flex-row md:flex-wrap md:items-center">
                {visibleActions.map((action) => {
                  const variant = action.variant ?? 'primary';
                  return (
                    <ContentBlockActionButton
                      key={action.id}
                      action={action}
                      variant={variant}
                      className={`${defaultButtonClasses} ${defaultButtonVariantClasses[variant]}`}
                      isEditing={isEditing}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
