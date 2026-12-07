import { Link as ContentSdkLink } from '@sitecore-content-sdk/nextjs';
import type { AriaAttributes, MouseEventHandler, ReactNode } from 'react';
import { BaseActionLink } from '@/design-system/atoms/BaseActionLink';
import { isSafeButtonHref } from '@/design-system/atoms/BaseButton/link-utils';
import type { NavLink, NavLinkField } from './nav-link-list.props';

/** Shown in Page Builder while a link has no text yet. */
export const EMPTY_LINK_PLACEHOLDER = '[Add link]';

/** Page Builder still edits a link whose href would run script, but never follows it. */
const withSafeHref = (field: NavLinkField): NavLinkField => {
  const href = field.value?.href ?? '';
  return { ...field, value: { ...field.value, href: isSafeButtonHref(href) ? href : '' } };
};

interface NavLinkAnchorProps extends AriaAttributes {
  navLink: NavLink;
  isEditing?: boolean;
  className?: string;
  /** The label's own wrapper, e.g. for its typography. Defaults to the link's text. */
  children?: ReactNode;
  /** Text for an editable link that has none yet. */
  placeholder?: string;
  onClick?: MouseEventHandler<HTMLElement>;
}

/**
 * One Nav Link List link. Page Builder gets the General Link field so authors edit its text and
 * destination inline; the published page gets an anchor, or plain text for a heading without a
 * destination.
 */
export function NavLinkAnchor({
  navLink,
  isEditing,
  className = '',
  children,
  placeholder = EMPTY_LINK_PLACEHOLDER,
  onClick,
  ...aria
}: NavLinkAnchorProps) {
  const label = children ?? (navLink.text || placeholder);

  if (isEditing && navLink.field) {
    return (
      <ContentSdkLink
        {...aria}
        field={withSafeHref(navLink.field)}
        className={`no-underline ${className}`}
        renderChildrenWhenEmpty
      >
        {label}
      </ContentSdkLink>
    );
  }

  if (!navLink.link) return <span className={className}>{label}</span>;

  return (
    <BaseActionLink {...aria} link={navLink.link} onClick={onClick} className={className}>
      {label}
    </BaseActionLink>
  );
}
