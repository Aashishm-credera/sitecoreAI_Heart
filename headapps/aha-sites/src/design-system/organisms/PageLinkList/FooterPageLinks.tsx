import { BaseActionLink } from '@/design-system/atoms/BaseActionLink';
import { FOCUS_RING } from '@/design-system/lib/focus-ring';
import type { PageLinkListVariantProps } from './page-link-list.props';

const ROOT = 'component page-link-list min-w-0 text-aha-text-default-secondary';
const INTERACTION = `rounded-aha-radius-md hover:bg-aha-surface-default-primary-hover hover:text-aha-text-default-primary active:bg-aha-surface-default-primary-hover ${FOCUS_RING}`;

function FooterHeading({ children }: { children: PageLinkListVariantProps['heading'] }) {
  return children ? (
    <h3 className="m-0 px-aha-spacing-inset-sm py-aha-spacing-inset-lg text-label-md font-bold">
      {children}
    </h3>
  ) : null;
}

/** Unheaded, bold links used by the footer's top-level lists. */
export function FooterDefault({
  id,
  className = '',
  heading,
  pageLinks,
}: PageLinkListVariantProps) {
  return (
    <div id={id} className={`${ROOT} ${className}`} data-page-link-list="FooterDefault">
      <FooterHeading>{heading}</FooterHeading>
      <ul className="m-0 flex list-none flex-col p-0">
        {pageLinks.map(({ id: linkId, title, link }) => (
          <li key={linkId} className="min-w-0">
            <BaseActionLink
              link={link}
              className={`inline-flex max-w-full items-center px-aha-spacing-inset-sm py-aha-spacing-inset-md text-label-md font-bold wrap-anywhere ${INTERACTION}`}
            >
              {title}
            </BaseActionLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A titled footer group with regular-weight child links. */
export function FooterLinks({ id, className = '', heading, pageLinks }: PageLinkListVariantProps) {
  return (
    <div id={id} className={`${ROOT} ${className}`} data-page-link-list="FooterLinks">
      <FooterHeading>{heading}</FooterHeading>
      <ul className="m-0 flex list-none flex-col p-0">
        {pageLinks.map(({ id: linkId, title, link }) => (
          <li key={linkId} className="min-w-0">
            <BaseActionLink
              link={link}
              className={`inline-flex max-w-full items-center px-aha-spacing-inset-sm py-aha-spacing-inset-md text-body-sm wrap-anywhere ${INTERACTION}`}
            >
              {title}
            </BaseActionLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Legal and policy links wrap into additional rows when the viewport narrows. */
export function GlobalFooterInlineLinks({
  id,
  className = '',
  heading,
  pageLinks,
}: PageLinkListVariantProps) {
  return (
    <div id={id} className={`${ROOT} ${className}`} data-page-link-list="GlobalFooterInlineLinks">
      {heading && <h3 className="sr-only">{heading}</h3>}
      <ul className="m-0 flex list-none flex-wrap gap-x-aha-spacing-gap-md p-0">
        {pageLinks.map(({ id: linkId, title, link }) => (
          <li key={linkId} className="min-w-0">
            <BaseActionLink
              link={link}
              className={`inline-flex min-h-11 max-w-full items-center px-aha-buttons-padding-x-label py-aha-buttons-padding-y-md text-left text-label-md font-bold wrap-anywhere ${INTERACTION}`}
            >
              {title}
            </BaseActionLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
