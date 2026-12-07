import { Image, Text } from '@sitecore-content-sdk/nextjs';
import { BaseActionLink } from '@/design-system/atoms/BaseActionLink';
import { BaseContainer } from '@/design-system/atoms/BaseContainer';
import { isSafeMediaSource, safeActionTarget } from '@/design-system/lib/action-target';
import { FOCUS_RING } from '@/design-system/lib/focus-ring';
import type { FooterUIProps } from './global-footer.props';
import { FooterReadingNavigation } from './FooterReadingNavigation';

const FOOTER_LEGAL_COPY_CLASS =
  'footer-legal-copy min-w-0 w-[calc(100vw-2*var(--aha-layout-container-page-margin-inline))]';

/** Four authored columns, then two authored rows. No production content or destinations. */
export function GlobalFooter({
  LogoField: logo,
  DescriptionField: description,
  TopColumns: columns = [],
  BottomRows = [],
  heading = { value: '' },
  navigationLabel = 'Footer navigation',
  logoLabel = typeof logo?.value?.alt === 'string' ? logo.value.alt : '',
  homeLink,
  isEditing = false,
  className = '',
  as: Root = 'div',
  ...props
}: FooterUIProps) {
  const editingHeight = isEditing ? ' min-h-(--aha-size-md)' : '';
  const [row1, ...remainingRows] = BottomRows;
  const hasRows = BottomRows.some(Boolean);
  const hasLogo =
    isSafeMediaSource(logo?.value?.src) || (isEditing && Boolean(logo) && !logo?.value?.src);
  const hasDescription = Boolean(
    description && (String(description.value ?? '').trim() || isEditing)
  );
  const hasBrand = hasLogo || hasDescription;
  if (!hasBrand && !columns.some(Boolean) && !hasRows) return null;
  const action =
    homeLink && 'href' in homeLink ? safeActionTarget({ href: homeLink.href }) : undefined;
  const imageAlt = typeof logo?.value?.alt === 'string' ? logo.value.alt.trim() : '';
  const accessibleLogoLabel = logoLabel.trim() || imageAlt;
  const isLogoLink = Boolean(action && accessibleLogoLabel);
  const logoImage = hasLogo ? (
    <Image
      field={{
        ...logo,
        value: {
          src: logo?.value?.src,
          alt: accessibleLogoLabel,
          width: logo?.value?.width,
          height: logo?.value?.height,
        },
      }}
      alt={accessibleLogoLabel}
      // Only a linked logo is a Tab stop, through its anchor; an unlinked one is an image.
      loading="lazy"
      className={`${hasDescription && !isLogoLink ? 'mb-aha-spacing-gap-lg ' : ''}h-(--aha-space-48) w-auto max-w-full rounded-aha-radius-lg object-contain object-left lg:h-(--aha-space-56)`}
    />
  ) : null;
  return (
    <Root
      {...props}
      className={`w-full min-w-0 border-t border-aha-border-default-secondary bg-aha-surface-default-primary text-aha-text-default-secondary shadow-aha-2xl ${className}`}
    >
      <FooterReadingNavigation navigationLabel={navigationLabel} isEditing={isEditing}>
        <BaseContainer className="max-w-none pt-aha-spacing-inset-5xl pb-aha-spacing-inset-6xl">
          {/* Visible in Page Builder so authors can find and edit the hidden heading. */}
          <Text field={heading} tag="h2" className={isEditing ? 'text-body-md' : 'sr-only'} />
          {(hasBrand || columns.some(Boolean)) && (
            <div className="grid min-w-0 gap-aha-layout-container-grid-column-gap md:grid-cols-2 lg:grid-cols-4">
              {(hasBrand || columns[0]) && (
                <div
                  className={`footer-primary-column grid min-w-0 content-start [&_[data-content-block]]:gap-0 [&_[data-content-block]>div]:text-body-md [&_[data-content-block]_a[href]]:text-inherit [&_[data-content-block]_a[href]]:no-underline [&_[data-content-block]>:is(h2,h3,h4)]:[font-size:var(--aha-font-size-16)] [&_[data-content-block]>:is(h2,h3,h4)]:[line-height:var(--aha-font-line-height-22)]${editingHeight}`}
                >
                  {hasBrand && (
                    <div
                      className={`${
                        hasDescription
                          ? 'mb-aha-spacing-gap-2xl'
                          : 'mb-[calc(var(--aha-spacing-inset-xl)+var(--aha-spacing-gap-2xl))]'
                      } grid min-w-0 justify-items-start`}
                    >
                      {hasLogo &&
                        (isLogoLink && action ? (
                          <BaseActionLink
                            link={action}
                            aria-label={accessibleLogoLabel}
                            className={`${hasDescription ? 'mb-aha-spacing-gap-lg ' : ''}inline-block w-fit max-w-full rounded-aha-radius-lg hover:opacity-80 active:opacity-80 ${FOCUS_RING}`}
                          >
                            {logoImage}
                          </BaseActionLink>
                        ) : (
                          logoImage
                        ))}
                      {hasDescription && (
                        <Text
                          field={description}
                          tag="p"
                          className="mb-aha-spacing-inset-xl w-full min-w-0 max-w-[17.125rem] text-body-lg whitespace-pre-line wrap-anywhere text-pretty"
                        />
                      )}
                    </div>
                  )}
                  {columns[0]}
                </div>
              )}
              {columns[1] && (
                <div
                  className={`footer-secondary-column grid min-w-0 content-start md:max-lg:[&>:first-child_li:first-child>*>span]:text-label-lg ${editingHeight}`}
                >
                  {columns[1]}
                </div>
              )}
              {columns.slice(2).some(Boolean) && (
                <div className="grid min-w-0 content-start md:col-span-2 lg:grid-cols-2 lg:gap-aha-layout-container-grid-column-gap [&_[data-slot=accordion-trigger]_[data-aha-icon]]:text-aha-foreground-default-quaternary [&_[data-slot=accordion-trigger][aria-expanded=true]_[data-aha-icon]]:text-aha-foreground-default-secondary">
                  {columns.slice(2).map((column, index) =>
                    column ? (
                      <div key={index} className={`grid min-w-0 content-start${editingHeight}`}>
                        {column}
                      </div>
                    ) : null
                  )}
                </div>
              )}
            </div>
          )}
        </BaseContainer>
        {hasRows && (
          <div className="bg-aha-surface-default-secondary">
            <BaseContainer className="grid min-w-0 max-w-none gap-0">
              {row1 && (
                <div className="footer-legal-links-row grid min-w-0 items-start lg:grid-cols-[minmax(0,1fr)_auto] xl:grid-cols-[minmax(0,60.415rem)_auto] xl:justify-start">
                  {row1}
                </div>
              )}
              {remainingRows.map((row, index) =>
                row ? (
                  isEditing ? (
                    <div key={index} className={`${FOOTER_LEGAL_COPY_CLASS}${editingHeight}`}>
                      {row}
                    </div>
                  ) : (
                    <div key={index} className={FOOTER_LEGAL_COPY_CLASS}>
                      {row}
                    </div>
                  )
                ) : null
              )}
            </BaseContainer>
          </div>
        )}
      </FooterReadingNavigation>
    </Root>
  );
}
