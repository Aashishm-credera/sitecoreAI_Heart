import { renderToStaticMarkup } from 'react-dom/server';
import { LayoutServicePageState } from '@sitecore-content-sdk/nextjs';
import type { ComponentRendering } from '@sitecore-content-sdk/nextjs';
import { describe, expect, it, vi } from 'vitest';
import {
  GlobalNavigation,
  MEGA_MENU_RIGHT_ALIGNED_CLASS,
} from '@/design-system/organisms/GlobalNavigation';
import { Default as GlobalNavMegaMenu } from '@/components/features/Navigation/GlobalNavMegaMenu/GlobalNavMegaMenu';
import type {
  GlobalNavMegaMenuFields,
  GlobalNavMegaMenuProps,
} from '@/components/features/Navigation/GlobalNavMegaMenu/global-nav-mega-menu.props';

// AppPlaceholder resolves components from the Sitecore context, which a static render does not
// have. Each column only needs to show which placeholder it renders.
vi.mock('@sitecore-content-sdk/nextjs', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@sitecore-content-sdk/nextjs')>()),
  AppPlaceholder: ({ name }: { name: string }) => <div data-placeholder={name} />,
}));

const FIELDS: GlobalNavMegaMenuFields = {
  MenuLinkTitle: { value: 'Explore Health Information' },
  MenuCta: {
    value: { href: '/health-topics', text: 'Explore Health Information', querystring: 'a=1' },
  },
};

const createProps = ({
  fields = FIELDS as GlobalNavMegaMenuProps['fields'],
  isEditing = false,
  styles,
  placeholders = { 'nav-col1-{*}': [{ componentName: 'PageLinkList' }] },
}: {
  fields?: GlobalNavMegaMenuProps['fields'];
  isEditing?: boolean;
  styles?: string;
  placeholders?: ComponentRendering['placeholders'];
} = {}): GlobalNavMegaMenuProps => ({
  rendering: { componentName: 'GlobalNavMegaMenu', uid: 'menu-uid', placeholders },
  params: { DynamicPlaceholderId: '2', ...(styles === undefined ? {} : { styles }) },
  fields,
  componentMap: new Map(),
  page: {
    layout: {} as GlobalNavMegaMenuProps['page']['layout'],
    locale: 'en',
    mode: {
      name: isEditing ? LayoutServicePageState.Edit : LayoutServicePageState.Normal,
      designLibrary: { isVariantGeneration: false },
      isNormal: !isEditing,
      isPreview: false,
      isEditing,
      isDesignLibrary: false,
    },
  },
});

// The menu reads the nav's state, so it is rendered inside the organism.
const render = (props: GlobalNavMegaMenuProps) =>
  renderToStaticMarkup(
    <GlobalNavigation label="Main" logo={{ href: '/', label: 'Home' }}>
      <GlobalNavMegaMenu {...props} />
    </GlobalNavigation>
  );

const placeholdersIn = (html: string) =>
  Array.from(html.matchAll(/data-placeholder="([^"]+)"/g), ([, name]) => name);

describe('Global Nav Mega Menu rendering', () => {
  it('renders the title, the CTA and only the columns with content', () => {
    const html = render(createProps());

    expect(html).toContain('data-nav-trigger="menu:menu-uid"');
    expect(html).toContain('Explore Health Information');
    expect(html).toContain('href="/health-topics?a=1"');
    expect(placeholdersIn(html)).toEqual(['nav-col1-2']);
  });

  it('keeps a four-column grid and each column in its own track when others are empty', () => {
    const html = render(
      createProps({ placeholders: { 'nav-col3-{*}': [{ componentName: 'NavLinkList' }] } })
    );

    expect(html).toContain('lg:grid-cols-4');
    expect(placeholdersIn(html)).toEqual(['nav-col3-2']);
    // Only column 3 is rendered, and it stays in the third track. (The nav bar has its own
    // col-start classes, so match the column wrappers only.)
    const columnTracks = Array.from(
      html.matchAll(/lg:row-start-1 [^"]*lg:col-start-(\d)/g),
      ([, track]) => track
    );
    expect(columnTracks).toEqual(['3']);
  });

  it('offers every column in Page Builder', () => {
    expect(placeholdersIn(render(createProps({ isEditing: true, placeholders: {} })))).toEqual([
      'nav-col1-2',
      'nav-col2-2',
      'nav-col3-2',
      'nav-col4-2',
    ]);
  });

  // Page Builder swaps the style class on the menu's <li> without re-rendering, so the layout must
  // key off the class rather than be picked from params.styles at render time.
  const menuClasses = (html: string) =>
    html.match(/<li class="([^"]*)"><button[^>]*data-nav-trigger/)?.[1].split(' ') ?? [];

  it('puts the rendering styles on the menu, so the Right style class right-aligns it', () => {
    expect(
      menuClasses(render(createProps({ styles: `other ${MEGA_MENU_RIGHT_ALIGNED_CLASS}` })))
    ).toEqual(expect.arrayContaining(['component', 'other', MEGA_MENU_RIGHT_ALIGNED_CLASS]));
    expect(menuClasses(render(createProps()))).not.toContain(MEGA_MENU_RIGHT_ALIGNED_CLASS);
  });

  it('carries the right-aligned layout whichever style is picked', () => {
    const html = render(createProps());
    expect(menuClasses(html)).toContain('lg:[&amp;.nav-menu-right-aligned]:ms-auto');
    // Several right-aligned menus group at the end: only the first pushes away from the rest.
    expect(menuClasses(html)).toContain(
      'lg:[.nav-menu-right-aligned~&amp;.nav-menu-right-aligned]:ms-0'
    );
    expect(html).toContain('lg:in-[.nav-menu-right-aligned]:text-label-sm');
  });

  it('drops a script CTA and names the drawer link after the menu without link text', () => {
    const scriptCta = render(
      createProps({ fields: { ...FIELDS, MenuCta: { value: { href: 'javascript:alert(1)' } } } })
    );
    expect(scriptCta).not.toContain('javascript:');

    const noText = render(
      createProps({ fields: { ...FIELDS, MenuCta: { value: { href: '/health-topics' } } } })
    );
    expect(noText).toMatch(/href="\/health-topics"[^>]*><span[^>]*>Explore Health Information/);
  });

  it('leaves out a menu without a title on the published page only', () => {
    const untitled = { ...FIELDS, MenuLinkTitle: { value: '  ' } };
    expect(render(createProps({ fields: untitled }))).not.toContain('data-nav-trigger');
    expect(render(createProps({ fields: untitled, isEditing: true }))).toContain(
      'data-nav-trigger'
    );
  });

  it('shows a hint without a datasource in Page Builder and nothing when published', () => {
    expect(render(createProps({ fields: {}, isEditing: true }))).toContain(
      'Missing Global Nav Mega Menu Datasource'
    );
    const published = render(createProps({ fields: {} }));
    expect(published).not.toContain('Missing Global Nav Mega Menu Datasource');
    expect(published).not.toContain('data-nav-trigger');
  });
});
