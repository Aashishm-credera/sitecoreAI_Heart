import { FOCUS_RING } from '@/design-system/lib/focus-ring';
import { CookieSettingsButton } from './CookieSettingsButton';
import { EMPTY_LINK_PLACEHOLDER, NavLinkAnchor } from './NavLinkAnchor';
import type { NavLink, NavLinkListVariantProps } from './nav-link-list.props';

const INTERACTION = `rounded-aha-radius-md hover:bg-aha-surface-default-primary-hover hover:text-aha-text-default-primary active:bg-aha-surface-default-primary-hover ${FOCUS_RING}`;

/** The tertiary button look from the Figma, as a wrapping row of links. */
const LINK = `inline-flex max-w-full min-h-11 items-center px-aha-buttons-padding-x-label py-aha-buttons-padding-y-md text-left text-label-md font-bold text-aha-text-default-tertiary wrap-anywhere [font-size:var(--aha-font-size-16)] [line-height:var(--aha-font-line-height-20)] ${INTERACTION}`;
const TRIM = '[text-box-trim:trim-both] [text-box-edge:cap_alphabetic]';

function Label({ navLink }: { navLink: NavLink }) {
  return <span className={TRIM}>{navLink.text || EMPTY_LINK_PLACEHOLDER}</span>;
}

/**
 * Nav Link List, Global Footer Inline Links variant: the footer's wrapping row of legal and policy
 * links. The Primary Link names the list for screen readers; Page Builder shows it so it can be
 * edited. A Nav Link marked as Cookie Settings opens OneTrust's preference center.
 */
export function NavLinkListInline({
  id,
  className = '',
  heading,
  links,
  isEditing,
}: NavLinkListVariantProps) {
  if (links.length === 0) return null;

  return (
    <div
      id={id}
      className={`component nav-link-list min-w-0 text-aha-text-default-secondary ${className}`}
    >
      {isEditing && heading ? (
        <p className="m-0 text-body-sm">
          <NavLinkAnchor navLink={heading} isEditing />
        </p>
      ) : (
        heading?.text && <h3 className="sr-only">{heading.text}</h3>
      )}
      <ul className="m-0 flex list-none flex-wrap gap-x-aha-spacing-gap-md p-0">
        {links.map((navLink) => (
          <li key={navLink.id} className="min-w-0">
            {navLink.opensCookieSettings && !isEditing ? (
              <CookieSettingsButton className={LINK}>
                <Label navLink={navLink} />
              </CookieSettingsButton>
            ) : (
              <NavLinkAnchor navLink={navLink} isEditing={isEditing} className={LINK}>
                <Label navLink={navLink} />
              </NavLinkAnchor>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
