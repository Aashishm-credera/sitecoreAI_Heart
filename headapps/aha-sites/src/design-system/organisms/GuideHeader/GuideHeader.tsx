import { useId } from 'react';
import { BaseBreadcrumb } from '@/design-system/atoms/BaseBreadcrumb';
import { cn } from '@/design-system/lib/cn';
import type { GuideHeaderProps } from './guide-header.types';

export function GuideHeader({
  id,
  className,
  metadata,
  image,
  title,
  description,
  status,
  breadcrumbItems,
  updatedLabel,
}: GuideHeaderProps) {
  const headingId = useId();
  if (!image && !title && !description) return null;

  return (
    <section
      id={id}
      aria-labelledby={title ? headingId : undefined}
      className={cn(
        // Keep the panel in flow so long content grows down, clear of the floating navigation.
        'relative flex w-full min-w-0 flex-col overflow-clip text-(--aha-text-default-primary) lg:min-h-[744px] lg:justify-end lg:pt-[calc(var(--global-navigation-reserve,var(--aha-size-xl))+var(--aha-size-md))] lg:pb-24 [&>[data-parallax-backdrop]]:lg:h-full',
        className
      )}
      data-rendering-uid={metadata?.uid}
      data-rendering-component={metadata?.componentName}
      data-rendering-datasource={metadata?.dataSource}
    >
      {image}

      <div
        className="hidden lg:absolute lg:bottom-0 lg:left-0 lg:block lg:h-(--aha-size-md) lg:w-full lg:rounded-t-(--aha-radius-4xl) lg:bg-(--aha-surface-default-primary)"
        aria-hidden="true"
      />

      {/* Figma dimensions and overlaps have no matching spacing or size tokens. */}
      <div
        className={cn(
          'relative z-10 flex w-full min-w-0 flex-col overflow-hidden rounded-t-(--aha-radius-4xl) border-b border-(--aha-border-default-secondary) bg-(--aha-surface-default-primary) lg:ms-(--aha-layout-container-page-margin-inline) lg:w-[565px] lg:rounded-(--aha-radius-3xl) lg:border-0 lg:shadow-aha-elevation-high-neutral xl:w-[602px]',
          image && '-mt-[77px] md:-mt-[30px] lg:mt-0'
        )}
      >
        {breadcrumbItems && breadcrumbItems.length > 0 && (
          // Figma measures the breadcrumb content separately from its 1px bottom divider.
          <div className="mx-(--aha-layout-container-page-margin-inline) box-content flex h-[52px] min-w-0 shrink-0 items-center border-b border-(--aha-border-default-secondary) md:h-[57px] lg:mx-0 lg:h-[59px] lg:px-(--aha-spacing-inset-5xl) xl:h-[61px]">
            <BaseBreadcrumb breadcrumbItems={breadcrumbItems} />
          </div>
        )}

        <div className="flex min-w-0 flex-col items-start gap-(--aha-spacing-inset-3xl) px-(--aha-layout-container-page-margin-inline) pt-(--aha-spacing-inset-3xl) pb-(--aha-spacing-inset-6xl) lg:gap-(--aha-spacing-inset-3xl) lg:px-(--aha-spacing-inset-5xl) lg:pt-(--aha-spacing-inset-xl) lg:pb-(--aha-spacing-inset-4xl)">
          <div className="flex w-full min-w-0 flex-col gap-(--aha-spacing-gap-xl)">
            {/* Figma letter spacing has no matching typography token. */}
            {title && (
              <h1
                id={headingId}
                className="w-full min-w-0 wrap-anywhere text-display-sm tracking-[-0.02em] uppercase md:text-display-md lg:text-display-lg"
              >
                {title}
              </h1>
            )}
            {description && (
              <div className="w-full min-w-0 wrap-anywhere text-body-md text-pretty md:text-body-lg">
                {description}
              </div>
            )}
          </div>

          {status && (
            <div className="flex max-w-full flex-wrap items-center gap-(--aha-spacing-gap-sm) rounded-(--aha-radius-pill) bg-(--aha-feedback-success-bg-primary) py-(--aha-spacing-inset-xs) ps-(--aha-spacing-inset-sm) pe-(--aha-spacing-inset-md) text-(--aha-feedback-success-text-primary) text-body-sm wrap-anywhere lg:min-h-8 lg:rounded-(--aha-radius-md)">
              {status.icon && (
                <span className="shrink-0 text-(--aha-feedback-success-icon-primary)">
                  {status.icon}
                </span>
              )}
              <span className="min-w-0 wrap-anywhere">
                {status.label}
                {status.date && (
                  <>
                    {status.label && ' • '}
                    {updatedLabel && `${updatedLabel} `}
                    {status.date}
                  </>
                )}
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
