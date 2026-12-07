'use client';

import { Image, RichText, Text } from '@sitecore-content-sdk/nextjs';
import { ButtonAction, buttonVariants } from '@/design-system/atoms/BaseButton';
import { OPEN_MODAL_EVENT } from '@/design-system/atoms/BaseActionLink';
import { AhaIcon, getIconDefinition, resolveIconName } from '@/design-system/design/icons';
import { isSafeMediaSource, safeActionTarget } from '@/design-system/lib/action-target';
import type { IconName } from '@/design-system/design/icons';
import type { ImageListProps } from './image-list.props';

// Use the single-color social glyph as a mask; its visible color comes from Token V2.
const getSocialGlyphName = (item: ImageListProps['items'][number]): IconName | undefined => {
  if (!item.icon) return undefined;
  if (!item.icon.startsWith('miscellaneous/social/') || item.icon.endsWith('-gray')) {
    return item.icon;
  }
  return resolveIconName(`${item.icon}-gray`, item.icon) ?? item.icon;
};

// Override the shared button's legacy presentation locally; FooterIcons keeps its styles.
const socialButtonStyles = [
  'min-h-(--ahav2-scale-44)! min-w-(--ahav2-scale-56)! max-w-full justify-center! gap-ahav2-inline-xs! rounded-ahav2-md! px-ahav2-none! py-[calc((var(--ahav2-scale-44)-var(--ahav2-scale-24))/2)]!',
  'text-ahav2-label-lg! text-ahav2-button-tertiary-text-default! hover:text-ahav2-button-tertiary-text-default! active:text-ahav2-button-tertiary-text-default!',
  // Paint a padded surface without changing the flush label alignment or causing layout shift.
  'bg-transparent! hover:bg-transparent! active:bg-transparent! focus-visible:bg-transparent!',
  "before:pointer-events-none before:absolute before:inset-y-0 before:-inset-x-ahav2-inline-xs before:-z-1 before:rounded-ahav2-md before:content-['']",
  'hover:before:bg-ahav2-button-tertiary-bg-hover active:before:bg-ahav2-button-tertiary-bg-hover focus-visible:before:bg-ahav2-button-tertiary-bg-hover',
  'focus-visible:outline-none! focus-visible:shadow-none! focus-visible:before:shadow-[0_2px_20px_0_var(--color-ahav2-shadow-drop),0_1px_2px_0_var(--color-ahav2-button-focus-ring-inner),0_0_0_var(--ahav2-stroke-md)_var(--color-ahav2-button-focus-ring-inner),0_0_0_var(--ahav2-stroke-lg)_var(--color-ahav2-button-focus-ring),inset_0_-1px_1.8px_0.65px_var(--color-ahav2-shadow-inner)]',
  'forced-colors:focus-visible:outline-solid! forced-colors:focus-visible:outline-2! aria-disabled:text-ahav2-text-disabled! text-center!',
].join(' ');

/** Native buttons are required by #246555, including for navigation destinations. */
export function StateSocialsView({
  heading,
  description,
  items,
  id,
  className = '',
  isEditing = false,
}: ImageListProps) {
  const hasHeading = Boolean(heading && (String(heading.value ?? '').trim() || isEditing));
  const hasDescription = Boolean(
    description && (String(description.value ?? '').trim() || isEditing)
  );
  const socials = items.flatMap((item) => {
    const hasCaption = Boolean(String(item.caption?.value ?? '').trim());
    const hasImage = isSafeMediaSource(item.image?.value?.src);
    const action = safeActionTarget(item.link);
    if (!isEditing && (!hasCaption || (!item.icon && !hasImage) || !action)) return [];
    return [{ ...item, icon: getSocialGlyphName(item), action, hasImage }];
  });

  if (!hasHeading && !hasDescription && !socials.length) return null;

  return (
    <div
      id={id}
      data-image-list="StateSocials"
      className={`flex w-full min-w-0 flex-col gap-ahav2-layout-media-gap rounded-ahav2-lg bg-ahav2-surface-raised-default px-ahav2-container-block-x py-ahav2-container-block-y text-ahav2-text-primary lg:flex-row lg:items-center ${className}`}
    >
      {(hasHeading || hasDescription) && (
        <div className="flex w-full min-w-0 flex-1 flex-col gap-ahav2-stack-xs wrap-anywhere text-pretty">
          {hasHeading && <Text field={heading} tag="h2" className="m-0 text-ahav2-header-lg" />}
          {hasDescription && (
            <RichText field={description} tag="div" className="text-ahav2-body-lg [&_p]:m-0" />
          )}
        </div>
      )}
      {socials.length > 0 && (
        // Desktop's 449px wrapping group plus Token V2 padding and borders.
        <div
          data-state-socials-group
          className="w-full min-w-0 rounded-ahav2-md border-(length:--ahav2-stroke-sm) border-ahav2-border-subtle p-ahav2-container-feature lg:w-[507px] lg:shrink-0"
        >
          <ul className="m-0 grid w-full min-w-0 list-none grid-cols-2 items-start gap-ahav2-inline-xl p-0 md:flex md:flex-wrap md:gap-x-ahav2-inline-4xl md:gap-y-ahav2-stack-3xl lg:gap-ahav2-inline-xl">
            {socials.map((item) => {
              const content = (
                <>
                  {(item.icon || item.hasImage) && (
                    <span
                      aria-hidden="true"
                      className="size-(--ahav2-scale-24) shrink-0 text-ahav2-icon-primary"
                    >
                      {item.icon ? (
                        <AhaIcon
                          name={item.icon}
                          size="md"
                          className="size-(--ahav2-scale-24)!"
                          // Social artwork is monochrome in this variant in Figma. Reuse its
                          // approved glyph as a mask so the Token V2 icon color can be applied.
                          style={
                            item.icon.startsWith('miscellaneous/social/')
                              ? {
                                  backgroundImage: 'none',
                                  backgroundColor: 'currentColor',
                                  maskImage: `url("${getIconDefinition(item.icon).assetPath}")`,
                                  maskPosition: 'center',
                                  maskRepeat: 'no-repeat',
                                  maskSize: 'contain',
                                }
                              : undefined
                          }
                        />
                      ) : (
                        <Image
                          field={{
                            ...item.image,
                            value: {
                              src: item.hasImage ? item.image?.value?.src : '',
                              alt: '',
                              width: 24,
                              height: 24,
                            },
                          }}
                          alt=""
                          width={24}
                          height={24}
                          loading="lazy"
                          className="size-(--ahav2-scale-24)! object-contain"
                        />
                      )}
                    </span>
                  )}
                  <Text
                    field={item.caption}
                    tag="span"
                    className="min-w-0 wrap-anywhere whitespace-normal"
                  />
                </>
              );

              return (
                <li key={item.id} className="min-w-0 max-w-full">
                  {isEditing ? (
                    // A disabled button swallows clicks and keystrokes, so Page Builder could not
                    // edit the caption inside it.
                    <div
                      className={buttonVariants({
                        variant: 'tertiary',
                        className: `component tertiary-button ${socialButtonStyles} cursor-text! select-text!`,
                      })}
                    >
                      {content}
                    </div>
                  ) : (
                    <ButtonAction
                      variant="tertiary"
                      disabled={!item.action}
                      aria-haspopup={item.action && 'modalId' in item.action ? 'dialog' : undefined}
                      styles={socialButtonStyles}
                      onClick={() => {
                        const action = item.action;
                        if (!action) return;
                        if ('modalId' in action) {
                          window.dispatchEvent(
                            new CustomEvent(OPEN_MODAL_EVENT, {
                              detail: { modalId: action.modalId },
                            })
                          );
                        } else if (action.target && action.target !== '_self') {
                          window.open(action.href, action.target, 'noopener,noreferrer');
                        } else {
                          window.location.assign(action.href);
                        }
                      }}
                    >
                      {content}
                    </ButtonAction>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
