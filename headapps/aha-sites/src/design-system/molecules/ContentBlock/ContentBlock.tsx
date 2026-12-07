import { Image, Text } from '@sitecore-content-sdk/nextjs';
import { Button } from '@/design-system/atoms/BaseButton';
import { isSafeButtonHref } from '@/design-system/atoms/BaseButton/link-utils';
import { DescriptionText } from '@/design-system/atoms/DescriptionText';
import type { ContentBlockProps } from './content-block.props';

const hasText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0;

/** SimpleBlock variant; its parent owns column width and spacing between instances. */
export function ContentBlock({
  HeadingField: headingInput,
  DescriptionField: descriptionInput,
  ImageField: imageInput,
  CTAField: ctaInput,
  headingTag = 'h3',
  id,
  className = '',
  isEditing = false,
}: ContentBlockProps) {
  const HeadingField = headingInput ?? undefined;
  const DescriptionField = descriptionInput ?? undefined;
  const ImageField = imageInput ?? undefined;
  const authoredCTA = ctaInput ?? undefined;
  const target = authoredCTA?.value?.target;
  const CTAField = authoredCTA && {
    ...authoredCTA,
    value: {
      ...authoredCTA.value,
      // Browsers treat reserved target keywords case-insensitively; the shared Button compares
      // against `_blank` when setting rel, so normalize that keyword in this isolated wrapper.
      target:
        typeof target === 'string' && target.trim().toLowerCase() === '_blank' ? '_blank' : target,
    },
  };
  const hasHeading = hasText(HeadingField?.value) || (isEditing && Boolean(HeadingField));
  const hasDescription =
    (hasText(DescriptionField?.value) &&
      Boolean(DescriptionField.value.replace(/<[^>]*>|&nbsp;|&#160;|\s/gi, ''))) ||
    (isEditing && Boolean(DescriptionField));
  const src = ImageField?.value?.src;
  // Media accepts web URLs and relative references, not email/telephone or executable URLs.
  const hasImage =
    hasText(src) &&
    isSafeButtonHref(src) &&
    /^https?:$/.test(new URL(src.trim(), 'https://internal.invalid').protocol);
  const hasCTA =
    hasText(CTAField?.value?.href) &&
    isSafeButtonHref(CTAField.value.href) &&
    hasText(CTAField.value.text);

  if (!hasHeading && !hasDescription && !hasImage && !hasCTA) return null;

  return (
    <div
      id={id}
      className={`flex w-full min-w-0 max-w-full flex-col items-start gap-0 wrap-anywhere text-aha-text-default-secondary ${className}`}
      data-content-block="default"
    >
      {hasHeading && (
        <Text
          tag={headingTag}
          field={HeadingField}
          className="m-0 w-full min-w-0 wrap-anywhere text-pretty text-heading-xs"
        />
      )}
      {hasDescription && (
        <DescriptionText DescriptionField={DescriptionField} size="m" isEditing={isEditing} />
      )}
      {hasImage && (
        <Image
          field={{
            ...ImageField,
            value: {
              src,
              alt: typeof ImageField?.value?.alt === 'string' ? ImageField.value.alt : '',
              width: ImageField?.value?.width,
              height: ImageField?.value?.height,
            },
          }}
          alt={typeof ImageField?.value?.alt === 'string' ? ImageField.value.alt : ''}
          loading="lazy"
          className="block h-auto max-w-full"
        />
      )}
      {hasCTA && (
        <Button variant="link" linkField={CTAField} styles="wrap-anywhere text-left text-body-sm" />
      )}
    </div>
  );
}

export { ContentBlock as SimpleBlock };
export { Default } from './Default';
export { HeroImageBanner } from './HeroImageBanner';
export { ImageBanner } from './ImageBanner';
