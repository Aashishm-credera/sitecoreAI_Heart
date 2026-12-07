import { renderToStaticMarkup } from 'react-dom/server';
import type { JSX } from 'react';
import { LayoutServicePageState } from '@sitecore-content-sdk/nextjs';
import { describe, expect, it, vi } from 'vitest';

const dictionary = vi.hoisted((): Record<string, string> => ({}));
vi.mock('next-intl', () => ({
  useTranslations: () =>
    Object.assign((key: string) => dictionary[key], { has: (key: string) => key in dictionary }),
}));
import { GlobalNavigation } from '@/design-system/organisms/GlobalNavigation';
import {
  Default,
  GlobalFooterInlineLinks,
  GlobalNavLinks,
} from '@/components/features/Navigation/NavLinkList/NavLinkList';
import type {
  NavLinkListFields,
  NavLinkListProps,
} from '@/components/features/Navigation/NavLinkList/nav-link-list.props';

const DATASOURCE: NavLinkListFields = {
  PrimaryLink: { jsonValue: { value: { href: '/health-topics', text: 'Conditions' } } },
  ViewAllLink: { jsonValue: { value: { href: '/health-topics/conditions', text: '' } } },
  children: {
    results: [
      {
        id: 'heart-failure',
        SecondaryLink: { jsonValue: { value: { href: '/heart-failure', text: 'Heart Failure' } } },
      },
      // No text: dropped from the published page.
      { id: 'no-text', SecondaryLink: { jsonValue: { value: { href: '/no-text' } } } },
      // No destination: dropped from the published page.
      { id: 'no-href', SecondaryLink: { jsonValue: { value: { text: 'Nowhere' } } } },
      // A script link is never a destination.
      {
        id: 'script',
        SecondaryLink: { jsonValue: { value: { href: 'javascript:alert(1)', text: 'Script' } } },
      },
    ],
  },
};

const createProps = ({
  datasource = DATASOURCE as NavLinkListFields | null,
  isEditing = false,
  styles = '',
} = {}): NavLinkListProps => ({
  rendering: { componentName: 'NavLinkList' },
  params: { RenderingIdentifier: 'conditions', styles },
  fields: datasource ? { data: { datasource } } : undefined,
  page: {
    layout: {} as NavLinkListProps['page']['layout'],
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

type Variant = (props: NavLinkListProps) => JSX.Element | null;

const render = (Variant: Variant, props: NavLinkListProps) =>
  renderToStaticMarkup(<Variant {...props} />);

const inNav = (Variant: Variant, props: NavLinkListProps) =>
  renderToStaticMarkup(
    <GlobalNavigation label="Main" logo={{ href: '/', label: 'Home' }}>
      <Variant {...props} />
    </GlobalNavigation>
  );

describe('Nav Link List rendering, Default variant', () => {
  it('publishes only links with text and a safe destination', () => {
    const html = render(Default, createProps());
    expect(html).toContain('href="/heart-failure"');
    expect(html).not.toContain('/no-text');
    expect(html).not.toContain('Nowhere');
    expect(html).not.toContain('javascript:');
  });

  it('does not render View All in the footer', () => {
    expect(render(Default, createProps())).not.toContain('/health-topics/conditions');
  });

  it('links the Primary Link as Explore All, from the dictionary or its English default', () => {
    expect(render(Default, createProps())).toContain('Explore All Conditions');
    dictionary.exploreAll = 'Ver todo';
    expect(render(Default, createProps())).toContain('Ver todo Conditions');
    delete dictionary.exploreAll;
  });

  it('puts the rendering styles on the root', () => {
    const html = render(Default, createProps({ styles: 'nav-link-list-primary' }));
    expect(html).toMatch(/^<div [^>]*id="conditions"[^>]*class="[^"]*nav-link-list-primary/);
  });

  it('renders a flat list when the Primary Link has no text', () => {
    const html = render(
      Default,
      createProps({
        datasource: { ...DATASOURCE, PrimaryLink: { jsonValue: { value: { href: '' } } } },
      })
    );
    expect(html).not.toContain('aria-expanded');
  });

  it('renders nothing without a datasource or links, and a hint in Page Builder', () => {
    expect(render(Default, createProps({ datasource: null }))).toBe('');
    expect(render(Default, createProps({ datasource: { children: { results: [] } } }))).toBe('');
    expect(render(Default, createProps({ datasource: null, isEditing: true }))).toContain(
      'Missing Nav Link List Datasource'
    );
  });

  it('keeps incomplete links in Page Builder so they can be filled in', () => {
    const html = render(Default, createProps({ isEditing: true }));
    expect(html).toContain('[Add link]');
    expect(html).toContain('Nowhere');
  });
});

describe('Nav Link List rendering, Global Nav Links variant', () => {
  it('links the Primary Link heading, its links and View All', () => {
    const html = inNav(GlobalNavLinks, createProps());
    // The heading names the list and is itself a link to the Primary Link's page.
    expect(html).toMatch(/<p id="[^"]+"[^>]*><a [^>]*href="\/health-topics"[^>]*>.*?Conditions/);
    expect(html).toContain('href="/heart-failure"');
    expect(html).toContain('href="/health-topics/conditions"');
  });

  it('shows a Primary Link without a destination as text', () => {
    const html = inNav(
      GlobalNavLinks,
      createProps({
        datasource: {
          ...DATASOURCE,
          PrimaryLink: { jsonValue: { value: { text: 'Conditions' } } },
        },
      })
    );
    expect(html).toMatch(/<p id="[^"]+"[^>]*><span [^>]*>.*?Conditions/);
    expect(html).not.toContain('href="/health-topics"');
  });

  it('sizes its links from the Primary Links style on the root, with or without a heading', () => {
    const grouped = inNav(GlobalNavLinks, createProps({ styles: 'nav-link-list-primary' }));
    const flat = inNav(
      GlobalNavLinks,
      createProps({
        styles: 'nav-link-list-primary',
        datasource: { ...DATASOURCE, PrimaryLink: { jsonValue: { value: { href: '' } } } },
      })
    );

    expect(grouped).toMatch(/<div id="conditions"[^>]*class="component[^"]*nav-link-list-primary/);
    expect(flat).toMatch(/<ul id="conditions"[^>]*class="component[^"]*nav-link-list-primary/);
    for (const html of [grouped, flat]) {
      expect(html).toContain('text-body-sm text-pretty in-[.nav-link-list-primary]:text-label-md');
    }
  });

  it('opens a level 3 view on compact screens', () => {
    expect(inNav(GlobalNavLinks, createProps())).toContain('data-nav-trigger="list:conditions"');
  });

  it('renders nothing outside a Global Navigation, and a hint in Page Builder', () => {
    expect(render(GlobalNavLinks, createProps())).toBe('');
    expect(render(GlobalNavLinks, createProps({ isEditing: true }))).toContain(
      'only shows in a Global Nav Mega Menu column'
    );
  });
});

const LEGAL: NavLinkListFields = {
  PrimaryLink: { jsonValue: { value: { text: 'Legal' } } },
  children: {
    results: [
      {
        id: 'privacy',
        SecondaryLink: { jsonValue: { value: { href: '/privacy', text: 'Privacy Policy' } } },
      },
      {
        id: 'cookies',
        SecondaryLink: {
          jsonValue: {
            value: {
              linktype: 'anchor',
              href: '',
              text: 'Cookie Settings',
              class: 'ot-sdk-show-settings',
            },
          },
        },
      },
    ],
  },
};

describe('Nav Link List rendering, Global Footer Inline Links variant', () => {
  it('names the row with the Primary Link and publishes its links', () => {
    const html = render(GlobalFooterInlineLinks, createProps({ datasource: LEGAL }));
    expect(html).toContain('<h3 class="sr-only">Legal</h3>');
    expect(html).toContain('href="/privacy"');
  });

  it('makes the ot-sdk-show-settings Nav Link a Cookie Settings button', () => {
    const html = render(GlobalFooterInlineLinks, createProps({ datasource: LEGAL }));
    expect(html).toMatch(/<button type="button"[^>]*>.*?Cookie Settings/);
  });

  it('drops the Cookie Settings Nav Link from variants without the button', () => {
    expect(render(Default, createProps({ datasource: LEGAL }))).not.toContain('Cookie Settings');
  });

  it('renders nothing without links, and a hint in Page Builder', () => {
    const empty = { children: { results: [] } };
    expect(render(GlobalFooterInlineLinks, createProps({ datasource: empty }))).toBe('');
    expect(
      render(GlobalFooterInlineLinks, createProps({ datasource: empty, isEditing: true }))
    ).toContain('Add Nav Link items');
  });
});
