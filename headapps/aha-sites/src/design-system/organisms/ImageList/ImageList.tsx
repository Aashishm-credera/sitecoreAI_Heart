import { Image, RichText, Text } from '@sitecore-content-sdk/nextjs';
import { AhaIcon } from '@/design-system/design/icons';
import { FooterImage } from '@/design-system/molecules/FooterImage';
import { isSafeMediaSource } from '@/design-system/lib/action-target';
import type { ImageField } from '@sitecore-content-sdk/nextjs';
import type { ImageListProps } from './image-list.props';
import { StateSocialsView } from './StateSocials';

const getTransformedImageSize = (image?: ImageField) => {
  const { src, width: fieldWidth, height: fieldHeight } = image?.value ?? {};
  if (!isSafeMediaSource(src)) return undefined;

  const url = new URL(src, 'https://internal.invalid');
  const width = Number(url.searchParams.get('w') ?? fieldWidth);
  const height = Number(url.searchParams.get('h') ?? fieldHeight);
  return Number.isFinite(width) && width > 0 && Number.isFinite(height) && height > 0
    ? { width, height }
    : undefined;
};

/** Reuses Image for both certification marks and the compact social icon variant. */
export function ImageList({
  variant = 'Default',
  heading,
  description,
  items,
  id,
  className = '',
  isEditing = false,
}: ImageListProps) {
  if (variant === 'StateSocials') {
    return (
      <StateSocialsView
        heading={heading}
        description={description}
        items={items}
        id={id}
        className={className}
        isEditing={isEditing}
      />
    );
  }
  const icons = variant === 'FooterIcons';
  const images = items.filter(
    (item) =>
      (icons && item.icon) ||
      isSafeMediaSource(item.image?.value?.src) ||
      (isEditing && Boolean(item.image))
  );
  const hasHeading = Boolean(heading && (String(heading.value ?? '').trim() || isEditing));
  const hasDescription = Boolean(
    description && (String(description.value ?? '').trim() || isEditing)
  );
  if (!images.length && !hasHeading && !hasDescription) return null;
  return (
    <div
      id={id}
      className={`min-w-0 ${!icons ? 'w-fit max-w-full lg:ml-auto' : ''} ${className}`}
      data-image-list={variant}
    >
      {hasHeading && (
        <Text
          field={heading}
          tag="h3"
          className="mb-aha-spacing-gap-sm text-label-md font-bold text-aha-text-default-secondary"
        />
      )}
      {hasDescription && (
        <RichText
          field={description}
          tag="div"
          className="mb-aha-spacing-gap-sm text-body-sm text-aha-text-default-secondary [&_p]:m-0"
        />
      )}
      {images.length > 0 && (
        <ul
          className={`m-0 flex list-none flex-wrap p-0 ${
            icons
              ? 'items-start gap-aha-spacing-gap-md md:max-w-[10.75rem] lg:max-w-[11.0625rem] xl:max-w-[12.25rem]'
              : 'w-fit max-w-full items-center gap-aha-spacing-gap-2xl'
          }`}
        >
          {images.map((item) => (
            <li key={item.id} className="w-fit min-w-0">
              <FooterImage
                image={
                  icons && item.icon ? (
                    <AhaIcon
                      name={item.icon}
                      size="md"
                      className="text-aha-foreground-default-quaternary"
                    />
                  ) : (
                    <Image
                      field={{
                        ...item.image,
                        value: {
                          src: item.image?.value?.src,
                          alt:
                            typeof item.image?.value?.alt === 'string' ? item.image.value.alt : '',
                          width: item.image?.value?.width,
                          height: item.image?.value?.height,
                        },
                      }}
                      alt={typeof item.image?.value?.alt === 'string' ? item.image.value.alt : ''}
                      loading="lazy"
                      style={!icons ? getTransformedImageSize(item.image) : undefined}
                      className={
                        icons
                          ? 'size-aha-icon-size-md! object-contain'
                          : 'max-w-full object-contain max-md:max-h-(--aha-space-36) max-md:h-auto! max-md:w-auto!'
                      }
                    />
                  )
                }
                link={item.link}
                linkLabel={
                  item.ariaLabel ||
                  (typeof item.image?.value?.alt === 'string' ? item.image.value.alt : undefined)
                }
                className={
                  icons
                    ? '[&_a]:flex [&_a]:p-aha-spacing-inset-xs [&_a]:items-center [&_a]:justify-center [&_img]:size-aha-icon-size-md! [&_img]:max-w-full'
                    : 'w-fit max-w-full [&_img]:max-w-full'
                }
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export const Default = (props: ImageListProps) => <ImageList {...props} variant="Default" />;
export const FooterIcons = (props: ImageListProps) => (
  <ImageList {...props} variant="FooterIcons" />
);
export const StateSocials = (props: ImageListProps) => (
  <ImageList {...props} variant="StateSocials" />
);
