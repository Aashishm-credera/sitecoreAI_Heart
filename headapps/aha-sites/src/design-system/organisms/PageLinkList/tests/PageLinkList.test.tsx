import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ActionLinkContext } from '@/design-system/atoms/BaseActionLink';
import { PageLinkList } from '@/design-system/organisms/PageLinkList';

const pageLinks = [
  {
    id: 'phd',
    title: 'Professional Heart Daily',
    description: 'For clinicians and researchers.',
    link: { href: 'https://www.professional.heart.org/en', target: '_blank' },
  },
  { id: 'donate', title: 'Donate', link: { modalId: 'donate' } },
];

describe('PageLinkList, Global Footer variants', () => {
  it('renders FooterDefault as a bold vertical list and preserves the rendering identifier', () => {
    const html = renderToStaticMarkup(
      <PageLinkList variant="FooterDefault" id="footer-main" pageLinks={pageLinks} />
    );

    expect(html).toContain('data-page-link-list="FooterDefault"');
    expect(html).toContain('id="footer-main"');
    expect(html).toContain('text-label-md font-bold');
    expect(html).toContain('Professional Heart Daily');
    expect(html).toContain('target="_blank" rel="noopener noreferrer"');
  });

  it('renders FooterLinks with a heading and regular-weight child links', () => {
    const html = renderToStaticMarkup(
      <PageLinkList variant="FooterLinks" heading="For Women" pageLinks={pageLinks} />
    );

    expect(html).toContain('data-page-link-list="FooterLinks"');
    expect(html).toContain('<h3');
    expect(html).toContain('For Women');
    expect(html).toContain('text-body-sm');
  });

  it('renders GlobalFooterInlineLinks as a wrapping legal-link row', () => {
    const html = renderToStaticMarkup(
      <PageLinkList variant="GlobalFooterInlineLinks" pageLinks={pageLinks} />
    );

    expect(html).toContain('data-page-link-list="GlobalFooterInlineLinks"');
    expect(html).toContain('flex-wrap');
    expect(html).toContain('Professional Heart Daily');
    expect(html).toContain('Donate');
  });
});

describe('PageLinkList, Global Nav promo variants', () => {
  const extLinks = [
    {
      id: 'phd',
      title: 'Professional Heart Daily',
      description: 'For clinicians and researchers.',
      link: { href: 'https://www.professional.heart.org/en', target: '_blank' },
      ariaLabel: 'Visit Professional Heart Daily',
    },
    { id: 'shop', title: 'Shop Heart', link: { href: 'https://shop.heart.org' } },
  ];

  it('styles Ext Links to Figma: 13px/140% description, inset-xs padding and a 16px icon', () => {
    const html = renderToStaticMarkup(
      <PageLinkList variant="GlobalNavExtLinks" pageLinks={extLinks} />
    );

    expect(html).toContain('text-[0.8125rem] leading-[1.4] tracking-[0.01em]');
    expect(html).not.toMatch(/[" ]text-body-sm[" ]/);
    expect(html).toContain('py-(--aha-spacing-inset-xs)');
    expect(html).toContain('size-(--aha-space-16)');
    expect(html).not.toContain('size-[var(--aha-icon-size-md)]');
  });

  it('names an Ext Link by its Aria Label, keeping the new-tab note', () => {
    const html = renderToStaticMarkup(
      <ActionLinkContext.Provider value={{ newTabLabel: 'opens in a new tab' }}>
        <PageLinkList variant="GlobalNavExtLinks" pageLinks={extLinks} />
      </ActionLinkContext.Provider>
    );

    expect(html).toContain('aria-label="Visit Professional Heart Daily (opens in a new tab)"');
    expect(html.match(/aria-label=/g)).toHaveLength(1);
  });

  const iconLinks = extLinks.map((link) => ({ ...link, image: <span>icon</span> }));

  it('styles Icon Links to Figma: 13px description and a 40px icon in a tile shaded on hover', () => {
    const html = renderToStaticMarkup(
      <PageLinkList variant="GlobalNavIconLinks" pageLinks={iconLinks} />
    );

    expect(html).toContain(
      'text-body-sm lg:text-[0.8125rem] lg:leading-[1.4] lg:tracking-[0.01em]'
    );
    expect(html).toContain('py-(--aha-spacing-inset-sm)');
    expect(html).toContain('[&amp;_img]:size-(--aha-space-40)');
    expect(html).toContain('group-hover/icon-link:bg-aha-surface-default-primary-hover');
    expect(html).toContain('group-hover/icon-link:border-transparent');
    expect(html).not.toMatch(/[" ]hover:bg-aha-surface-default-primary-hover/);
  });

  it('names an Icon Link by its Aria Label, keeping the new-tab note', () => {
    const html = renderToStaticMarkup(
      <ActionLinkContext.Provider value={{ newTabLabel: 'opens in a new tab' }}>
        <PageLinkList variant="GlobalNavIconLinks" pageLinks={iconLinks} />
      </ActionLinkContext.Provider>
    );

    expect(html).toContain('aria-label="Visit Professional Heart Daily (opens in a new tab)"');
    expect(html.match(/aria-label=/g)).toHaveLength(1);
  });

  it('keeps the Ext Links card hover', () => {
    const html = renderToStaticMarkup(
      <PageLinkList variant="GlobalNavExtLinks" pageLinks={extLinks} />
    );

    expect(html).toMatch(/[" ]hover:bg-aha-surface-default-primary-hover/);
  });
});
