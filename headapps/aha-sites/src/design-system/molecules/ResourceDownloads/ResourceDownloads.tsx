import { Image, Text } from '@sitecore-content-sdk/nextjs';
import { AhaIcon } from '@/design-system/design/icons';
import { cn } from '@/design-system/lib/cn';
import { getFieldValue } from '@/lib/component-props';
import { ResourceDownloadAction } from './ResourceDownloadAction';
import type { ResourceDownloadsProps, ResourceDownloadItem } from './resource-downloads.props';

const rootClassName = [
  'resource-downloads box-border flex w-full min-w-[min(100%,var(--aha-size-layout-320))] flex-col items-start',
  'gap-(--aha-spacing-gap-4xl) p-(--aha-spacing-inset-xl)',
  'border border-(--aha-border-default-secondary) rounded-(--aha-radius-2xl) bg-(--aha-surface-default-primary)',
  'transition-colors duration-(--aha-transition-control-duration) ease-(--aha-transition-control-easing)',
].join(' ');
const contentClassName = [
  'resource-downloads-content flex min-w-0 flex-col items-start justify-center self-stretch',
  'gap-(--aha-spacing-inset-4xl) md:flex-row md:items-center',
].join(' ');
const wrapperClassName =
  'resource-downloads-wrapper flex min-w-0 flex-1 items-start gap-(--aha-spacing-inset-xl)';
const artworkClassName = 'resource-downloads-artwork flex shrink-0 items-center justify-center';
const imageClassName = 'resource-downloads-image size-(--aha-space-72) object-contain object-top';
const textClassName = [
  'resource-downloads-text flex min-w-0 flex-1 flex-col items-start justify-center',
  'gap-(--aha-spacing-inset-xs) [overflow-wrap:anywhere] text-pretty',
].join(' ');
const titleClassName =
  'resource-downloads-title m-0 self-stretch not-italic text-heading-xs text-(--aha-text-default-tertiary)';
const descriptionClassName =
  'resource-downloads-description m-0 self-stretch not-italic text-body-sm text-(--aha-text-default-secondary)';

/** Editable, content-driven Resource Downloads banner from the Sitecore datasource. */
export function ResourceDownloads({
  fields,
  isEditing = false,
  id,
  className,
}: ResourceDownloadsProps) {
  const datasource = fields?.data?.datasource;
  if (!datasource)
    return isEditing ? (
      <div className="is-empty-hint">Resource Downloads: assign a datasource.</div>
    ) : null;

  const title = getFieldValue(datasource.title);
  const description = getFieldValue(datasource.description);
  const image = getFieldValue(datasource.image);
  const downloads = datasource.downloads;
  const items: readonly ResourceDownloadItem[] = Array.isArray(downloads)
    ? downloads
    : (downloads as { results?: readonly ResourceDownloadItem[] } | undefined)?.results || [];
  const options = (items || []).map((item) => {
    const file = getFieldValue(item.file);
    return {
      id: item.id,
      href: file?.value?.href || '',
      label: getFieldValue(item.label)?.value || file?.value?.text || '',
      filename: getFieldValue(item.filename)?.value,
    };
  });

  return (
    <section id={id} className={cn(rootClassName, className)}>
      <div className={contentClassName}>
        <div className={wrapperClassName}>
          <div className={artworkClassName} aria-hidden="true">
            {image?.value?.src || (isEditing && image) ? (
              <Image field={image} alt="" className={imageClassName} />
            ) : (
              <AhaIcon name="pictoral/download-document" size="xl" aria-hidden="true" />
            )}
          </div>
          <div className={textClassName}>
            {(title?.value || isEditing) && (
              <Text tag="h2" field={title} className={titleClassName} />
            )}
            {(description?.value || isEditing) && (
              <Text tag="p" field={description} className={descriptionClassName} />
            )}
          </div>
        </div>
        <ResourceDownloadAction
          options={options}
          label={getFieldValue(datasource.ctaLabel)?.value || 'Download PDF'}
          ariaLabel={getFieldValue(datasource.ctaAriaLabel)?.value}
          navigationLabel={getFieldValue(datasource.navigationLabel)?.value}
          errorMessage={getFieldValue(datasource.errorMessage)?.value}
          downloadingMessage={getFieldValue(datasource.downloadingMessage)?.value}
          downloadedMessage={getFieldValue(datasource.downloadedMessage)?.value}
          isEditing={isEditing}
        />
      </div>
    </section>
  );
}
