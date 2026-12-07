import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { GlobalFooter, type FooterUIProps } from '..';
import { Default } from '@/components/features/Navigation/GlobalFooter/GlobalFooter';
import type { GlobalFooterProps as BackendGlobalFooterProps } from '@/components/features/Navigation/GlobalFooter/global-footer.props';
import type { ComponentRendering } from '@sitecore-content-sdk/nextjs';
import { fixturePage, footerLogo } from '../stories/footer.fixtures';

vi.mock('@sitecore-content-sdk/nextjs', async (original) => ({
  ...(await original<typeof import('@sitecore-content-sdk/nextjs')>()),
  AppPlaceholder: ({
    name,
    render,
  }: {
    name: string;
    render?: (components: ReactNode[], data: ComponentRendering[]) => ReactNode;
  }) => {
    const count = name.startsWith('footer-col2') ? 2 : 1;
    const children = Array.from({ length: count }, (_, index) => (
      <span key={`${name}-${index}`} data-placeholder={name}>
        Authored component
      </span>
    ));
    const data = Array.from({ length: count }, (_, index) => ({
      uid: `${name}-${index}`,
      componentName: 'Authored component',
    }));
    return render?.(children, data) ?? children;
  },
}));
const labels = {
  heading: { value: 'Footer resources' },
  navigationLabel: 'Footer navigation',
  logoLabel: 'AHA home',
};
const render = (props: Partial<FooterUIProps> = {}) =>
  renderToStaticMarkup(<GlobalFooter as="footer" {...labels} {...props} />);
const sdkProps = (): BackendGlobalFooterProps => ({
  navigationLabel: labels.navigationLabel,
  logoLabel: labels.logoLabel,
  rendering: { componentName: 'GlobalFooter' },
  params: { DynamicPlaceholderId: '1' },
  componentMap: new Map(),
  page: fixturePage,
});

describe('Global Footer', () => {
  it('omits an entirely empty footer', () => {
    expect(render()).toBe('');
    expect(render({ DescriptionField: { value: '' } })).toBe('');
    expect(
      render({
        DescriptionField: { value: ' ' },
        LogoField: { value: { src: 'data:image/svg+xml,test' } },
      })
    ).toBe('');
  });
  it('renders authored content in four columns, then two rows', () => {
    const html = render({
      id: 'footer',
      className: 'custom-footer',
      LogoField: footerLogo,
      DescriptionField: { value: 'Health & hope\nFor everyone' },
      homeLink: { href: '/', target: '_blank' },
      TopColumns: [
        <p key="1">Contacts</p>,
        <p key="2">General</p>,
        <p key="3">Women</p>,
        <p key="4">Communities</p>,
      ],
      BottomRows: [<p key="policies">Policies</p>, <p key="legal">Legal</p>],
    });
    expect(html).toContain('<footer id="footer"');
    expect(html).toContain('<nav aria-label="Footer navigation"');
    expect(html).toMatch(/<h2[^>]*class="sr-only"[^>]*>Footer resources/);
    expect(html).toContain('aria-label="AHA home"');
    expect(html).toContain('href="/"');
    expect(html).not.toContain('target="_blank"');
    expect(html).toContain('whitespace-pre-line');
    for (const [before, after] of [
      ['Contacts', 'General'],
      ['General', 'Women'],
      ['Women', 'Communities'],
      ['Communities', 'Policies'],
      ['Policies', 'Legal'],
    ])
      expect(html.indexOf(before)).toBeLessThan(html.indexOf(after));
  });
  it('stacks both audience columns across the full width at the medium breakpoint', () => {
    const html = render({
      TopColumns: [
        <p key="1">Contact</p>,
        <p key="2">General links</p>,
        <p key="3">Women and business</p>,
        <p key="4">Communities and education</p>,
      ],
    });
    expect(html).toContain('md:col-span-2 lg:grid-cols-2');
  });
  it('uses the full footer span and token page margins for both surfaces', () => {
    const html = render({
      DescriptionField: { value: 'Health and hope' },
      TopColumns: [<p key="links">Links</p>],
      BottomRows: [<p key="policies">Policies</p>, <p key="legal">Legal</p>],
    });
    expect(html.match(/max-w-none/g)).toHaveLength(2);
    expect(html.match(/px-aha-layout-container-page-margin-inline/g)).toHaveLength(2);
    expect(html).toContain('w-[calc(100vw-2*var(--aha-layout-container-page-margin-inline))]');
    expect(html).toContain('text-body-lg whitespace-pre-line');
    expect(html).toContain('w-full min-w-0 max-w-[17.125rem]');
    expect(html).not.toContain('xl:text-body-2xl');
  });
  it('uses the responsive logo size and footer top inset from the design scale', () => {
    const html = render({ LogoField: footerLogo, TopColumns: [<p key="links">Links</p>] });
    expect(html).toContain('h-(--aha-space-48)');
    expect(html).toContain('lg:h-(--aha-space-56)');
    expect(html).toContain('pt-aha-spacing-inset-5xl');
  });
  it('moves brand spacing to the last present content item without adding gaps for missing fields', () => {
    const withDescription = render({
      LogoField: footerLogo,
      DescriptionField: { value: 'Health and hope' },
      homeLink: { href: '/' },
    });
    expect(withDescription).toContain('mb-aha-spacing-gap-lg inline-block');
    expect(withDescription).toContain('mb-aha-spacing-inset-xl w-full min-w-0 max-w-[17.125rem]');
    expect(withDescription).toContain('mb-aha-spacing-gap-2xl grid min-w-0 justify-items-start');
    expect(withDescription).not.toContain(
      'mb-[calc(var(--aha-spacing-inset-xl)+var(--aha-spacing-gap-2xl))]'
    );

    const logoOnly = render({ LogoField: footerLogo });
    expect(logoOnly).not.toContain('mb-aha-spacing-gap-lg inline-block');
    expect(logoOnly).toContain(
      'mb-[calc(var(--aha-spacing-inset-xl)+var(--aha-spacing-gap-2xl))] grid'
    );

    const unlinkedWithDescription = render({
      LogoField: footerLogo,
      DescriptionField: { value: 'Health and hope' },
    });
    expect(unlinkedWithDescription).toContain('mb-aha-spacing-gap-lg h-(--aha-space-48)');
  });
  it('keeps the logo unlinked for missing, unsafe or modal homepage destinations', () => {
    for (const homeLink of [undefined, { href: 'javascript:evil' }, { modalId: 'home' }]) {
      const html = render({ LogoField: footerLogo, homeLink });
      expect(html).toContain('<img');
      expect(html).not.toContain('<a');
    }
  });
  it('keeps a named unlinked logo a plain image, out of the Tab order', () => {
    const html = render({ LogoField: footerLogo, logoLabel: 'American Heart Association' });
    expect(html).toContain('alt="American Heart Association"');
    expect(html).not.toMatch(/<img[^>]*tabindex=/);
    expect(html).not.toContain('<a');
    expect(html).not.toMatch(/role="(?:button|link)"/);
  });
  it('keeps exactly one keyboard stop on a linked logo, using the media alt as label fallback', () => {
    const html = render({ LogoField: footerLogo, homeLink: { href: '/' }, logoLabel: ' ' });
    expect(html).toContain('aria-label="American Heart Association"');
    expect(html).toContain('href="/"');
    expect(html).not.toMatch(/<img[^>]*tabindex=/);
    expect(html.match(/<a /g)).toHaveLength(1);
  });
  it('keeps decorative and editing images out of the Tab order', () => {
    const decorative = render({
      LogoField: { value: { src: '/logo.svg', alt: '' } },
      logoLabel: '',
      homeLink: { href: '/' },
    });
    expect(decorative).toContain('alt=""');
    expect(decorative).not.toMatch(/<a|tabindex=/);
    const editing = render({ LogoField: footerLogo, isEditing: true });
    expect(editing).toContain('<img');
    expect(editing).not.toMatch(/<img[^>]*tabindex=/);
  });
  it('handles missing logo alt, description-only, sparse columns and either bottom row', () => {
    expect(
      render({ LogoField: { value: { src: '/logo.svg', alt: 'Media name' } }, logoLabel: '' })
    ).toContain('alt="Media name"');
    expect(render({ LogoField: { value: { src: '/logo.svg' } }, logoLabel: '' })).toContain(
      'alt=""'
    );
    expect(render({ DescriptionField: { value: 'Mission' } })).toContain('Mission');
    expect(render({ TopColumns: [null, <p key="one">Links</p>, null] })).toContain('Links');
    expect(render({ BottomRows: [<p key="policies">Policies</p>] })).not.toContain(
      'md:grid-cols-2'
    );
    expect(render({ BottomRows: [null, <p key="copyright">Copyright</p>], as: 'div' })).toMatch(
      /^<div/
    );
  });
  it('retains editable empty fields and editor column heights using the current props', () => {
    const html = render({
      isEditing: true,
      DescriptionField: { value: '', metadata: { fieldId: 'footer-description' } },
      TopColumns: [<span key="slot">Editor slot</span>],
    });
    expect(html).toContain('min-h-(--aha-size-md)');
    expect(html).toContain('text-body-lg whitespace-pre-line');
    expect(html).toContain('Editor slot');
    expect(html).toContain('footer-description');
  });
  it('hands all six populated placeholders to the existing SDK and unwraps both field representations', () => {
    const props = sdkProps();
    props.fields = {
      data: {
        datasource: {
          Logo: { jsonValue: footerLogo },
          Description: { jsonValue: { value: 'Mission' } },
        },
      },
    };
    props.params = {
      RenderingIdentifier: 'site-footer',
      styles: 'authored-style',
      DynamicPlaceholderId: '1',
    };
    props.homeLink = { href: '/' };
    props.rendering.placeholders = Object.fromEntries(
      [
        'footer-col1',
        'footer-col2',
        'footer-col3',
        'footer-col4',
        'footer-row1',
        'footer-row2',
      ].map((name) => [`${name}-{*}`, [{ componentName: 'ContentBlock' }]])
    );
    const html = renderToStaticMarkup(<Default {...props} />);
    expect(html).toMatch(/^<div id="site-footer"/);
    expect(html).toContain('authored-style');
    expect(html).toContain('Mission');
    expect(html.match(/data-placeholder=/g)).toHaveLength(7);
    expect(html).toContain('mb-(--aha-space-24) md:mb-aha-spacing-gap-2xl pb-aha-spacing-inset-xl');
    expect(html).toContain('pt-aha-spacing-inset-4xl');
    expect(html).toContain('mt-aha-spacing-inset-3xl');
    expect(html).toContain('pb-aha-spacing-inset-4xl');
    expect(html).not.toContain('py-aha-spacing-inset-4xl');
    props.fields = { Logo: footerLogo, Description: { value: 'Flat mission' } };
    expect(renderToStaticMarkup(<Default {...props} />)).toContain('Flat mission');
  });
  it('renders the authored Heading field and accessibility configuration', () => {
    const props = sdkProps();
    props.fields = {
      data: {
        datasource: {
          Logo: { jsonValue: footerLogo },
          Heading: { jsonValue: { value: 'Configured footer heading' } },
        },
      },
    };
    props.navigationLabel = 'Configured footer navigation';
    props.logoLabel = 'Configured home label';
    props.homeLink = { href: '/home', target: '_blank' };
    const html = renderToStaticMarkup(<Default {...props} />);
    expect(html).toContain('<h2 class="sr-only">Configured footer heading</h2>');
    expect(html).toContain('aria-label="Configured footer navigation"');
    expect(html).toContain('aria-label="Configured home label"');
    expect(html).toContain('href="/home"');
    expect(html).not.toContain('target="_blank"');
  });
  it('supports the existing two-field backend without additional required configuration', () => {
    const props = sdkProps();
    delete props.navigationLabel;
    delete props.logoLabel;
    props.fields = { Logo: footerLogo, Description: { value: 'Current backend mission' } };
    const html = renderToStaticMarkup(<Default {...props} />);
    expect(html).toContain('alt="American Heart Association"');
    expect(html).not.toMatch(/tabindex=/);
    expect(html).toContain('Current backend mission');
    expect(html).not.toContain('<h2');
    expect(html).not.toContain('<footer');
    expect(html).toContain('href="/"');
    expect(html.match(/<a /g)).toHaveLength(1);
    expect(html).not.toContain('target="_blank"');
  });
  it('preserves normal-page hiding and partial-design editing behavior', () => {
    const props = sdkProps();
    props.fields = { Description: { value: 'Footer in partial design' } };
    props.page = { ...fixturePage, mode: { ...fixturePage.mode, isEditing: true } };
    expect(renderToStaticMarkup(<Default {...props} />)).toBe('');
    props.page = {
      ...props.page,
      layout: {
        sitecore: {
          ...props.page.layout.sitecore,
          route: {
            name: 'Footer partial design',
            templateId: '{FD2059FD-6043-4DFE-8C04-E2437CE87634}',
            placeholders: {},
          },
        },
      },
    };
    const html = renderToStaticMarkup(<Default {...props} />);
    expect(html).toContain('Footer in partial design');
    expect(html.match(/data-placeholder=/g)).toHaveLength(7);
  });
  it('uses concrete dynamic placeholder keys and forwards root HTML attributes', () => {
    const props = sdkProps();
    props.params.DynamicPlaceholderId = '7';
    props.rendering.placeholders = { 'footer-col4-7': [{ componentName: 'ContentBlock' }] };
    const html = renderToStaticMarkup(<Default {...props} />);
    expect(html).toContain('data-placeholder="footer-col4-7"');
    expect(html.match(/data-placeholder=/g)).toHaveLength(1);
    expect(
      render({
        as: 'div',
        DescriptionField: { value: 'Mission' },
        'aria-describedby': 'footer-intro',
        title: 'Footer',
        style: { opacity: 1 },
      })
    ).toContain('aria-describedby="footer-intro"');
  });
  it('omits empty published placeholders but exposes them to editors without a datasource', () => {
    const props = sdkProps();
    expect(renderToStaticMarkup(<Default {...props} />)).toBe('');
    props.page = {
      ...fixturePage,
      mode: { ...fixturePage.mode, isEditing: true, isDesignLibrary: true },
    };
    expect(renderToStaticMarkup(<Default {...props} />).match(/data-placeholder=/g)).toHaveLength(
      7
    );
    props.rendering.placeholders = { 'footer-col1': [] };
    props.page = fixturePage;
    expect(renderToStaticMarkup(<Default {...props} />)).toBe('');
  });
});
