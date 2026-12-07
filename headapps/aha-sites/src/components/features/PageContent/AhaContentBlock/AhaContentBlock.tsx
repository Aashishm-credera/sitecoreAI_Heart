import type { JSX } from 'react';
import {
  ContentBlock as SimpleBlockUI,
  Default as DefaultUI,
  HeroImageBanner as HeroImageBannerUI,
  ImageBanner as ImageBannerUI,
  mapContentBlockFields,
} from '@/design-system/molecules/ContentBlock';
import type { ContentBlockAction } from '@/design-system/molecules/ContentBlock';
import { isButtonVariant } from '@/design-system/atoms/BaseButton/button-variants';
import {
  hasUnsafeDescriptionLink,
  sanitizeDescriptionHtml,
} from '@/components/foundation/rich-text/description-field';
import { toAdaptiveColor } from '@/components/foundation/color/adaptive-color-field';
import { toFocalPercent } from '@/components/foundation/image/image-field';
import { cn } from '@/design-system/lib/cn';
import { getDatasource, getFieldValue } from '@/lib/component-props';
import type {
  AhaContentBlockFields,
  AhaContentBlockProps,
  AhaContentBlockVariant,
} from './aha-content-block.props';

/** Sitecore rendering name: AhaContentBlock. Keep the SXA ContentBlock registration separate. */

const EMPTY_CTA_PLACEHOLDER = '[Add call to action]';

// Every variant shares one datasource template. Simple Block shows only Heading and Description,
// so a datasource with neither has nothing for it to render.
const SIMPLE_BLOCK_FIELDS = ['Heading', 'Description'];
const MEDIA_FIELDS = ['Heading', 'Description', 'Image', 'CallToActionLeft', 'CallToActionRight'];

/** Heading, Description and Image with their editing metadata, the description sanitized. */
const toText = (props: AhaContentBlockProps) => {
  const mapped = mapContentBlockFields(props.fields, sanitizeDescriptionHtml);
  return {
    heading: mapped.HeadingField ?? undefined,
    description: mapped.DescriptionField ?? undefined,
    image: mapped.ImageField ?? undefined,
  };
};

/**
 * The left and right General Links as actions, styled by their CTA Variant droplists. The link
 * field is passed whole so Page Builder can edit its text and destination inline.
 */
const toActions = (
  datasource: AhaContentBlockFields,
  defaultLeftVariant: ContentBlockAction['variant']
): ContentBlockAction[] =>
  (['Left', 'Right'] as const).flatMap((side) => {
    const link = getFieldValue(datasource[`CallToAction${side}`]);
    if (!link) return [];
    const variant =
      getFieldValue(datasource[`Cta${side}Variant`])?.value?.trim().toLowerCase() ?? '';
    const target = link.value?.target;
    return {
      id: side.toLowerCase(),
      label: { value: link.value?.text ?? '' },
      linkField: {
        ...link,
        value: {
          ...link.value,
          target: target?.trim().toLowerCase() === '_blank' ? '_blank' : target,
        },
      },
      variant: isButtonVariant(variant)
        ? variant
        : side === 'Left'
          ? defaultLeftVariant
          : 'secondary',
      editingPlaceholder: EMPTY_CTA_PLACEHOLDER,
    };
  });

const toFocalPoint = (datasource: AhaContentBlockFields) => ({
  x: toFocalPercent(getFieldValue(datasource.FocalPointX)),
  y: toFocalPercent(getFieldValue(datasource.FocalPointY)),
});

// Alignment and background come from params.styles as classes on the `component` root, where
// Page Builder swaps them live when the author picks a different Style.
const toRootProps = ({ params }: AhaContentBlockProps) => ({
  id: params.RenderingIdentifier || undefined,
  className: cn('component', params.styles),
});

/**
 * Page Builder hints for rules the shared template cannot enforce. The Image field has no
 * Required validator, because Simple Block datasources have no image.
 */
const getEditingHints = (
  datasource: AhaContentBlockFields,
  variant: AhaContentBlockVariant
): string[] => {
  const hints = hasUnsafeDescriptionLink(getFieldValue(datasource.Description)?.value)
    ? ['A link has a destination that is not allowed and will not work on the published page']
    : [];
  if (variant === 'SimpleBlock') return hints;

  if (!getFieldValue(datasource.Image)?.value?.src?.trim()) {
    hints.push('Select an Image in the Content Block fields');
  }
  if (variant === 'ImageBanner' && getFieldValue(datasource.CallToActionRight)?.value?.href) {
    hints.push('Image Banner shows one call to action. The Right Call to Action is not displayed');
  }
  return hints;
};

const renderSimpleBlock = (props: AhaContentBlockProps, isEditing: boolean): JSX.Element => {
  const { heading, description } = toText(props);
  return (
    <SimpleBlockUI
      HeadingField={heading}
      DescriptionField={description}
      isEditing={isEditing}
      id={props.params.RenderingIdentifier || undefined}
      // The footer columns style this block directly, so it has no `component` root class.
      className={props.params.styles?.trim() || undefined}
    />
  );
};

const renderDefault = (
  datasource: AhaContentBlockFields,
  props: AhaContentBlockProps,
  isEditing: boolean
): JSX.Element => (
  <DefaultUI
    {...toRootProps(props)}
    {...toText(props)}
    actions={toActions(datasource, 'primary')}
    focalPoint={toFocalPoint(datasource)}
    isEditing={isEditing}
  />
);

// The photo's scrim darkens towards the Adaptive Color.
const renderHeroImageBanner = (
  datasource: AhaContentBlockFields,
  props: AhaContentBlockProps,
  isEditing: boolean
): JSX.Element => (
  <HeroImageBannerUI
    {...toRootProps(props)}
    {...toText(props)}
    actions={toActions(datasource, 'primary')}
    focalPoint={toFocalPoint(datasource)}
    tint={toAdaptiveColor(getFieldValue(datasource.AdaptiveColor))}
    isEditing={isEditing}
  />
);

// The compact banner shows the left CTA only; the right one belongs to the two-action variants.
const renderImageBanner = (
  datasource: AhaContentBlockFields,
  props: AhaContentBlockProps,
  isEditing: boolean
): JSX.Element => (
  <ImageBannerUI
    {...toRootProps(props)}
    {...toText(props)}
    action={toActions(datasource, 'secondary').find(({ id }) => id === 'left')}
    focalPoint={toFocalPoint(datasource)}
    tint={toAdaptiveColor(getFieldValue(datasource.AdaptiveColor))}
    isEditing={isEditing}
  />
);

const renderVariant = (
  datasource: AhaContentBlockFields,
  props: AhaContentBlockProps,
  variant: AhaContentBlockVariant,
  isEditing: boolean
): JSX.Element => {
  switch (variant) {
    case 'SimpleBlock':
      return renderSimpleBlock(props, isEditing);
    case 'HeroImageBanner':
      return renderHeroImageBanner(datasource, props, isEditing);
    case 'ImageBanner':
      return renderImageBanner(datasource, props, isEditing);
    case 'Default':
      return renderDefault(datasource, props, isEditing);
  }
};

const renderContentBlock = (
  props: AhaContentBlockProps,
  variant: AhaContentBlockVariant
): JSX.Element | null => {
  const isEditing = props.page.mode.isEditing;
  const datasource = getDatasource(props.fields);
  const fieldNames = variant === 'SimpleBlock' ? SIMPLE_BLOCK_FIELDS : MEDIA_FIELDS;

  // No datasource: nothing on the published page, a hint in Page Builder.
  if (!datasource || !fieldNames.some((name) => name in datasource)) {
    return isEditing ? (
      <span className="is-empty-hint">Missing AHA Content Block Datasource</span>
    ) : null;
  }

  const rendered = renderVariant(datasource, props, variant, isEditing);
  if (!isEditing) return rendered;

  return (
    <>
      {rendered}
      {getEditingHints(datasource, variant).map((hint) => (
        <span key={hint} className="is-empty-hint">
          {hint}
        </span>
      ))}
    </>
  );
};

export const Default = (props: AhaContentBlockProps): JSX.Element | null =>
  renderContentBlock(props, 'Default');

export const SimpleBlock = (props: AhaContentBlockProps): JSX.Element | null =>
  renderContentBlock(props, 'SimpleBlock');

export const HeroImageBanner = (props: AhaContentBlockProps): JSX.Element | null =>
  renderContentBlock(props, 'HeroImageBanner');

export const ImageBanner = (props: AhaContentBlockProps): JSX.Element | null =>
  renderContentBlock(props, 'ImageBanner');
