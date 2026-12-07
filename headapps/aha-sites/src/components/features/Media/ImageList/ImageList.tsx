import type { JSX } from 'react';
import { ImageList as ImageListUI } from '@/design-system/organisms/ImageList';
import type { ImageListItem as ImageListUIItem } from '@/design-system/organisms/ImageList';
import { getIconName } from '@/components/foundation/icon/icon-field';
import { getLinkDestination } from '@/components/foundation/link/link-field';
import { resolveIconName } from '@/design-system/design/icons';
import { getDatasource, getFieldValue } from '@/lib/component-props';
import type {
  ImageListItemFields,
  ImageListItemUIProps,
  ImageListProps,
  ImageListUIProps,
} from './image-list.props';

type ImageListVariant = 'Default' | 'FooterIcons' | 'StateSocials';

const textOf = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

const hasText = (field: { value?: string } | null | undefined): boolean =>
  Boolean(field?.value?.trim());

const hasImage = (field: { value?: { src?: string } } | null | undefined): boolean =>
  Boolean(field?.value?.src?.trim());

/** Page Builder gets every field, empty or not, so authors can edit it inline. */
const keepIf = <T,>(field: T | undefined, hasValue: boolean, isEditing: boolean): T | null =>
  hasValue || isEditing ? (field ?? null) : null;

/** An Image child item for the UI component, or nothing when it has no published content. */
const toImageItem = (
  item: ImageListItemFields,
  isEditing: boolean,
  variant: ImageListVariant
): ImageListItemUIProps[] => {
  const imageFile = getFieldValue(item.ImageFile) ?? undefined;
  const imageCaption = getFieldValue(item.ImageCaption) ?? undefined;
  const linkField = getFieldValue(item.Link) ?? undefined;
  const destination = getLinkDestination(linkField?.value);
  const icon =
    variant !== 'Default'
      ? (resolveIconName(getIconName(getFieldValue(item.Icon)), null) ?? undefined)
      : undefined;

  if (!isEditing && !hasImage(imageFile) && !icon) return [];

  const authoredLabel = textOf(getFieldValue(item.AriaLabel)?.value);
  const imageAlt = textOf(imageFile?.value?.alt);

  return [
    {
      id: item.id,
      ImageFileField: keepIf(imageFile, hasImage(imageFile), isEditing),
      ImageCaptionField: keepIf(imageCaption, hasText(imageCaption), isEditing),
      link: destination,
      icon,
      ariaLabel: authoredLabel || (!imageAlt ? textOf(item.name) || undefined : undefined),
    },
  ];
};

/**
 * The UI model shared by every variant, or `null` when there is nothing to publish. Fields are
 * passed whole rather than as markup so the UI component can keep Page Builder editing metadata.
 */
const toImageListUIProps = (
  { fields, params, page }: ImageListProps,
  variant: ImageListVariant
): ImageListUIProps | null => {
  const isEditing = page.mode.isEditing;
  const datasource = getDatasource(fields);
  if (!datasource) return null;

  const heading = getFieldValue(datasource.Heading) ?? undefined;
  const description = getFieldValue(datasource.Description) ?? undefined;
  const images = (datasource.children?.results ?? []).flatMap((item) =>
    item?.id ? toImageItem(item, isEditing, variant) : []
  );

  if (!isEditing && !hasText(heading) && !hasText(description) && images.length === 0) {
    return null;
  }

  return {
    id: params.RenderingIdentifier || undefined,
    className: params.styles?.trim() || undefined,
    HeadingField: keepIf(heading, hasText(heading), isEditing),
    DescriptionField: keepIf(description, hasText(description), isEditing),
    Images: images,
    isPageEditing: isEditing,
  };
};

const renderImageList = (props: ImageListProps, variant: ImageListVariant): JSX.Element | null => {
  const isEditing = props.page.mode.isEditing;
  const datasource = getDatasource(props.fields);

  if (!datasource || Object.keys(datasource).length === 0) {
    return isEditing ? <span className="is-empty-hint">Missing Image List Datasource</span> : null;
  }

  const uiProps = toImageListUIProps(props, variant);
  if (!uiProps) return null;

  const items: ImageListUIItem[] = uiProps.Images.map((image) => ({
    id: image.id,
    image: image.ImageFileField ?? undefined,
    caption: image.ImageCaptionField ?? undefined,
    link: image.link,
    icon: image.icon,
    ariaLabel: image.ariaLabel,
  }));

  return (
    <>
      <ImageListUI
        variant={variant}
        id={uiProps.id}
        className={uiProps.className}
        heading={uiProps.HeadingField ?? undefined}
        description={uiProps.DescriptionField ?? undefined}
        items={items}
        isEditing={uiProps.isPageEditing}
      />
      {isEditing && uiProps.Images.length === 0 && (
        <span className="is-empty-hint">Add an Image item to the Image List</span>
      )}
    </>
  );
};

export const Default = (props: ImageListProps): JSX.Element | null =>
  renderImageList(props, 'Default');

export const FooterIcons = (props: ImageListProps): JSX.Element | null =>
  renderImageList(props, 'FooterIcons');

export const StateSocials = (props: ImageListProps): JSX.Element | null =>
  renderImageList(props, 'StateSocials');
