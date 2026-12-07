import type { ReactNode } from 'react';
import { BaseActionLink } from '@/design-system/atoms/BaseActionLink';
import { AhaIcon } from '@/design-system/design/icons';
import { FOCUS_RING } from '@/design-system/lib/focus-ring';
import type { PageLinkListVariantProps } from './page-link-list.props';

const CARD = `flex w-full items-center rounded-(--aha-radius-lg) bg-aha-surface-default-primary ${FOCUS_RING}`;
const COLOR_TRANSITION =
  'transition-colors duration-(--aha-transition-control-duration) ease-(--aha-transition-control-easing)';

// Figma sets Ext Links descriptions at 13px / 140% / 1% tracking on every breakpoint. No text
// token matches: text-body-sm grows to 14px / 21px from lg.
const EXT_LINK_DESCRIPTION =
  'font-(family-name:--aha-text-body-sm-family) font-(--aha-text-body-sm-weight) text-[0.8125rem] leading-[1.4] tracking-[0.01em]';
// Icon Links follow text-body-sm (13px / 20px) below lg, then Figma keeps 13px at 140% / 1%.
const ICON_LINK_DESCRIPTION =
  'text-body-sm lg:text-[0.8125rem] lg:leading-[1.4] lg:tracking-[0.01em]';

function PromoText({
  title,
  description,
  paddingClassName,
  descriptionClassName,
}: {
  title: ReactNode;
  description?: ReactNode;
  paddingClassName: string;
  descriptionClassName: string;
}) {
  return (
    <span
      className={`flex min-w-0 flex-1 flex-col gap-(--aha-spacing-gap-xs) text-pretty ${paddingClassName}`}
    >
      <span className="text-label-sm text-aha-text-default-secondary">{title}</span>
      {description && (
        <span className={`${descriptionClassName} text-aha-text-default-tertiary`}>
          {description}
        </span>
      )}
    </span>
  );
}

/**
 * Page Link List, Global Nav Icon Links variant: the secondary promo links (9). The icon tile is
 * decorative, so the Page Link's Image is hidden from assistive technology. On hover Figma keeps
 * the card and shades only the tile, dropping its border.
 */
export function GlobalNavIconLinks({ id, className = '', pageLinks }: PageLinkListVariantProps) {
  return (
    <ul
      id={id}
      className={`m-0 flex list-none flex-col gap-(--aha-spacing-gap-md) p-0 lg:py-(--aha-spacing-inset-sm) ${className}`}
    >
      {pageLinks.map(({ id, title, description, image, link, ariaLabel }) => (
        <li key={id}>
          <BaseActionLink
            link={link}
            aria-label={ariaLabel}
            className={`${CARD} group/icon-link gap-(--aha-spacing-gap-lg)`}
          >
            {image && (
              <span
                aria-hidden="true"
                className={`flex size-18 shrink-0 items-center justify-center rounded-(--aha-radius-xl) border border-aha-border-default-secondary bg-aha-surface-default-primary ${COLOR_TRANSITION} group-hover/icon-link:border-transparent group-hover/icon-link:bg-aha-surface-default-primary-hover [&_img]:size-(--aha-space-40)`}
              >
                {image}
              </span>
            )}
            <PromoText
              title={title}
              description={description}
              paddingClassName="py-(--aha-spacing-inset-sm)"
              descriptionClassName={ICON_LINK_DESCRIPTION}
            />
          </BaseActionLink>
        </li>
      ))}
    </ul>
  );
}

/** Page Link List, Global Nav Ext Links variant: the external promo links (17). */
export function GlobalNavExtLinks({ id, className = '', pageLinks }: PageLinkListVariantProps) {
  return (
    <ul
      id={id}
      className={`m-0 flex list-none flex-col gap-(--aha-spacing-gap-xl) p-0 lg:py-(--aha-spacing-inset-sm) ${className}`}
    >
      {pageLinks.map(({ id, title, description, link, ariaLabel }) => (
        <li key={id}>
          <BaseActionLink
            link={link}
            aria-label={ariaLabel}
            className={`${CARD} ${COLOR_TRANSITION} hover:bg-aha-surface-default-primary-hover gap-(--aha-spacing-gap-md) border border-aha-border-default-secondary px-(--aha-spacing-inset-lg) py-(--aha-spacing-inset-md)`}
          >
            <PromoText
              title={title}
              description={description}
              paddingClassName="py-(--aha-spacing-inset-xs)"
              descriptionClassName={EXT_LINK_DESCRIPTION}
            />
            {/* Figma keeps the icon at 16px; the md icon token grows to 20px from lg. */}
            <AhaIcon
              name="interface/general/link-external-01"
              size="md"
              aria-hidden
              className="size-(--aha-space-16) shrink-0 text-aha-text-default-secondary"
            />
          </BaseActionLink>
        </li>
      ))}
    </ul>
  );
}
