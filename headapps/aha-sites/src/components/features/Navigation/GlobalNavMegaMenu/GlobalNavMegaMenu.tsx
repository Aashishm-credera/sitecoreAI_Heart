import { JSX } from 'react';
import { AppPlaceholder, Text } from '@sitecore-content-sdk/nextjs';
import {
  GlobalNavigationColumn,
  GlobalNavigationMegaMenu,
} from '@/design-system/organisms/GlobalNavigation';
import type { GlobalNavigationLink } from '@/design-system/organisms/GlobalNavigation';
import { cn } from '@/design-system/lib/cn';
import { getLinkDestination } from '@/components/foundation/link/link-field';
import { hasPlaceholderContent } from '@/components/foundation/placeholder/placeholder-content';
import { getDatasource, getFieldValue } from '@/lib/component-props';
import type { GlobalNavMegaMenuProps } from './global-nav-mega-menu.props';

/** Each placeholder and the grid column it sits in. */
const COLUMN_PLACEHOLDERS = [
  { prefix: 'nav-col1', column: 1 },
  { prefix: 'nav-col2', column: 2 },
  { prefix: 'nav-col3', column: 3 },
  { prefix: 'nav-col4', column: 4 },
] as const;

const EMPTY_HINT = 'Missing Global Nav Mega Menu Datasource';

/**
 * Global Nav Mega Menu: a level 1 link of the Global Navigation and the drawer it opens. It is
 * placed in the nav's global-nav-menus placeholder, which hides it while a page is edited, so it
 * only renders in the Header partial design, the Design Library and on the published site.
 */
export const Default = ({
  fields,
  params,
  page,
  rendering,
  componentMap,
}: GlobalNavMegaMenuProps): JSX.Element | null => {
  const isEditing = page.mode.isEditing;
  const datasource = getDatasource(fields);

  // No datasource: nothing on the published page, a hint in Page Builder. The nav renders its
  // menus in a list, so the hint is a list item too.
  if (!datasource || Object.keys(datasource).length === 0) {
    return isEditing ? (
      <li>
        <span className="is-empty-hint">{EMPTY_HINT}</span>
      </li>
    ) : null;
  }

  const titleField = getFieldValue(datasource.MenuLinkTitle);
  const title = titleField?.value?.trim() ?? '';

  // Without a title the level 1 link has no name, so the published page leaves the menu out.
  // Page Builder keeps it so the empty field can be filled in.
  if (!title && !isEditing) {
    return null;
  }

  const cta = getFieldValue(datasource.MenuCta)?.value;
  const ctaDestination = getLinkDestination(cta);
  const menuCta: GlobalNavigationLink | undefined = ctaDestination && {
    ...ctaDestination,
    // Without link text the drawer link repeats the menu's name.
    text: cta?.text?.trim() || title,
  };

  // Empty columns must not add markup to the published page. The others keep their own grid
  // column, so the menu stays four columns wide.
  const columns = COLUMN_PLACEHOLDERS.filter(
    ({ prefix }) => isEditing || hasPlaceholderContent(rendering, prefix)
  );

  return (
    <GlobalNavigationMegaMenu
      // The rendering's uid is unique on the page, so it keys which menu is open.
      id={rendering.uid ?? params.RenderingIdentifier ?? title}
      menuLinkTitle={<Text field={titleField} />}
      menuCta={menuCta}
      // `component` marks the rendering root, which is where Pages swaps a changed style's class,
      // so the Mega Menu Alignment style right-aligns the menu without a reload.
      className={cn('component', params.styles)}
    >
      {columns.map(({ prefix, column }) => (
        <GlobalNavigationColumn key={prefix} column={column}>
          <AppPlaceholder
            page={page}
            componentMap={componentMap}
            // Dynamic so each column's key is unique to this menu.
            name={`${prefix}-${params.DynamicPlaceholderId}`}
            rendering={rendering}
          />
        </GlobalNavigationColumn>
      ))}
    </GlobalNavigationMegaMenu>
  );
};
