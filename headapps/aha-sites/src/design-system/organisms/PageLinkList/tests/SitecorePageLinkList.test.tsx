import { renderToStaticMarkup } from 'react-dom/server';
import { LayoutServicePageState } from '@sitecore-content-sdk/nextjs';
import { describe, expect, it } from 'vitest';
import {
  Default,
  FooterDefault,
  FooterLinks,
  GlobalNavExtLinks,
  GlobalFooterInlineLinks,
  GlobalNavIconLinks,
} from '@/components/features/Navigation/PageLinkList/PageLinkList';
import type {
  PageLinkFields,
  PageLinkListFields,
  PageLinkListProps,
} from '@/components/features/Navigation/PageLinkList/page-link-list.props';

const LINKS: PageLinkFields[] = [
  // A Page Item only: its title and URL.
  {
    id: 'page-only',
    PageItem: {
      targetItem: {
        url: { path: '/health/heart-attack' },
        PageTitle: { value: 'Heart Attack' },
        MetaDescription: { value: 'What a heart attack is' },
      },
    },
  },
  // Overrides win over the Page Item. Its Icon is an icon picker item below the site's Icons.
  {
    id: 'override',
    PageItem: { targetItem: { url: { path: '/ignored' }, PageTitle: { value: 'Ignored' } } },
    Title: { value: 'Professional Heart Daily' },
    Link: { value: { href: 'https://professional.heart.org', target: '_blank' } },
    AriaLabel: { value: 'Visit Professional Heart Daily' },
    Icon: {
      jsonValue: {
        name: 'medical-add',
        url: '/sitecore/content/AHA/Heart/Icons/Pictoral/medical-add',
        fields: {},
      },
    },
  },
  // Neither a Page Item nor a Link: no destination.
  { id: 'no-destination', Title: { value: 'Nowhere' } },
  // A script link is never a destination.
  { id: 'script', Title: { value: 'Script' }, Link: { value: { href: 'javascript:alert(1)' } } },
];

const DATASOURCE: PageLinkListFields = {
  Heading: { value: 'Professional <sup>Benefits</sup><script>x</script>' },
  children: { results: LINKS },
};

const createProps = ({
  datasource = DATASOURCE as PageLinkListFields | null,
  isEditing = false,
} = {}): PageLinkListProps => ({
  rendering: { componentName: 'PageLinkList' },
  params: { RenderingIdentifier: 'benefits' },
  fields: datasource ? { data: { datasource } } : undefined,
  page: {
    layout: {} as PageLinkListProps['page']['layout'],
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

const render = (props: PageLinkListProps) => renderToStaticMarkup(<GlobalNavExtLinks {...props} />);

describe('Page Link List rendering, Global Nav Ext Links variant', () => {
  it('links to each Page Item or its Link override, with the override title first', () => {
    const html = render(createProps());

    expect(html).toContain('href="/health/heart-attack"');
    expect(html).toContain('Heart Attack');
    expect(html).toContain('href="https://professional.heart.org"');
    expect(html).toContain('Professional Heart Daily');
    expect(html).not.toContain('Ignored');
  });

  it("names a link by its Page Link's Aria Label", () => {
    const html = render(createProps());

    expect(html).toContain('aria-label="Visit Professional Heart Daily"');
    expect(html.match(/aria-label=/g)).toHaveLength(1);
  });

  it('shows the description, falling back to the Page Item meta description', () => {
    const html = render(createProps());

    expect(html).toContain('What a heart attack is');
    expect(html).toContain('target="_blank"');
  });

  it('leaves out links without a safe destination on the published page', () => {
    const html = render(createProps());

    expect(html).not.toContain('Nowhere');
    expect(html).not.toContain('Script');
    expect(html).not.toContain('javascript:');
  });

  it('keeps links without a destination in Page Builder, so they can be fixed', () => {
    const html = render(createProps({ isEditing: true }));

    expect(html).toContain('Nowhere');
    expect(html).not.toContain('javascript:');
  });

  it('renders nothing when published without a datasource or links, and a hint in Page Builder', () => {
    expect(render(createProps({ datasource: null }))).toBe('');
    expect(render(createProps({ datasource: { children: { results: [] } } }))).toBe('');
    expect(render(createProps({ datasource: null, isEditing: true }))).toContain(
      'Missing Page Link List Datasource'
    );
  });
});

describe('Page Link List rendering, Global Nav Icon Links variant', () => {
  const html = renderToStaticMarkup(<GlobalNavIconLinks {...createProps()} />);

  it('shows each link with its Page Link Icon, hidden from assistive technology', () => {
    expect(html).toContain('href="https://professional.heart.org"');
    expect(html).toContain('data-aha-icon="pictoral/medical-add"');
    expect(html).toMatch(/<span aria-hidden="true"[^>]*><span[^>]*data-aha-icon="pictoral/);
  });

  it('shows no icon tile for a link without an Icon', () => {
    expect(html.match(/data-aha-icon="pictoral\//g)).toHaveLength(1);
  });

  it('keeps the Page Link Icon at 40px on every breakpoint', () => {
    expect(html).toMatch(/data-aha-icon="pictoral\/medical-add"/);
    expect(html).toContain('size-(--aha-space-40)');
    expect(html).not.toContain('size-[var(--aha-icon-size-2xl)]');
  });

  it("names a link by its Page Link's Aria Label", () => {
    expect(html).toContain('aria-label="Visit Professional Heart Daily"');
    expect(html.match(/aria-label=/g)).toHaveLength(1);
  });
});

describe('Page Link List rendering, Global Footer variants', () => {
  it('renders FooterDefault as a flat footer list', () => {
    const html = renderToStaticMarkup(<FooterDefault {...createProps()} />);

    expect(html).toContain('data-page-link-list="FooterDefault"');
    expect(html).toContain('Heart Attack');
    expect(html).toContain('href="/health/heart-attack"');
    expect(html).toContain('Professional Heart Daily');
    expect(html).not.toContain('What a heart attack is');
  });

  it('renders FooterLinks with an editable heading and fallback page titles', () => {
    const html = renderToStaticMarkup(<FooterLinks {...createProps({ isEditing: true })} />);

    expect(html).toContain('data-page-link-list="FooterLinks"');
    expect(html).toContain('Professional <sup>Benefits</sup>');
    expect(html).toContain('Heart Attack');
  });

  it('renders GlobalFooterInlineLinks as a horizontal policy-link list', () => {
    const html = renderToStaticMarkup(<GlobalFooterInlineLinks {...createProps()} />);

    expect(html).toContain('data-page-link-list="GlobalFooterInlineLinks"');
    expect(html).toContain('flex-wrap');
    expect(html).toContain('Heart Attack');
  });
});

describe('Page Link List rendering, Default variant', () => {
  it('renders the cards under the sanitized heading', () => {
    const html = renderToStaticMarkup(<Default {...createProps()} />);

    expect(html).toContain('Professional <sup>Benefits</sup>');
    expect(html).not.toContain('<script>');
    expect(html).toContain('href="/health/heart-attack"');
    expect(html).not.toContain('Nowhere');
  });

  it('shows a Page Link Icon over the fallback images, and an authored Image over the Icon', () => {
    const icon = LINKS[1].Icon;
    const siteImage = { value: { src: '/site.png', alt: '' } };
    const withLinks = (results: PageLinkFields[]): PageLinkListProps => ({
      ...createProps(),
      fields: {
        data: {
          datasource: { ...DATASOURCE, children: { results } },
          siteSettings: { GlobalSocialFallbackImage: siteImage },
        },
      },
    });

    const iconOnly = renderToStaticMarkup(
      <Default {...withLinks([{ ...LINKS[0], Icon: icon }])} />
    );
    expect(iconOnly).toContain('data-aha-icon="pictoral/medical-add"');
    expect(iconOnly).not.toContain('site.png');

    const both = renderToStaticMarkup(
      <Default
        {...withLinks([
          { ...LINKS[0], Icon: icon, Image: { value: { src: '/override.png', alt: '' } } },
        ])}
      />
    );
    expect(both).toContain('override.png');
    expect(both).not.toContain('pictoral/medical-add');

    const unknownIcon = renderToStaticMarkup(
      <Default
        {...withLinks([
          {
            ...LINKS[0],
            Icon: {
              jsonValue: { name: 'x', url: '/sitecore/content/Heart/Icons/not-real', fields: {} },
            },
          },
        ])}
      />
    );
    expect(unknownIcon).toContain('site.png');
  });

  it('renders nothing published without a heading, and a hint in Page Builder without a datasource', () => {
    const withoutHeading = createProps({ datasource: { children: { results: LINKS } } });
    expect(renderToStaticMarkup(<Default {...withoutHeading} />)).toBe('');
    expect(
      renderToStaticMarkup(<Default {...createProps({ datasource: null, isEditing: true })} />)
    ).toContain('Missing Page Link List Datasource');
  });
});
