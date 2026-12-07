import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HeroImageBanner } from '..';
import type { HeroImageBannerProps } from '..';
import { HeroImageBanner as SitecoreHero } from '@/components/features/PageContent/AhaContentBlock/AhaContentBlock';
import { fixturePage } from '@/design-system/organisms/GlobalFooter/stories/footer.fixtures';

const props: HeroImageBannerProps = {
  heading: { value: 'Together for healthier hearts' },
  description: { value: '<p>Explore our <strong>resources</strong>.</p>' },
  image: {
    value: { src: '/hero.jpg', alt: 'Friends supporting each other', width: 1600, height: 600 },
  },
  actions: [
    { id: 'learn', label: { value: 'Learn more' }, variant: 'primary' },
    {
      id: 'join',
      label: { value: 'Join us' },
      variant: 'secondary',
      linkField: { value: { href: '/join', text: 'Join us' } },
    },
  ],
};

describe('HeroImageBanner', () => {
  it('exports a Content Block variant with readable fields, media, a native button and a link', () => {
    const html = renderToStaticMarkup(<HeroImageBanner {...props} />);
    expect(html).toContain('data-content-block="HeroImageBanner"');
    expect(html).toContain('Together for healthier hearts');
    expect(html).toContain('<strong>resources</strong>');
    expect(html).toContain('alt="Friends supporting each other"');
    expect(html.match(/<button /g)).toHaveLength(1);
    expect(html.match(/<a /g)).toHaveLength(1);
    expect(html).toContain('href="/join"');
    expect(html).toContain('data-icon-name="interface/arrows/chevron-right"');
  });

  it('keeps the CTA label typography alongside its colour', () => {
    const html = renderToStaticMarkup(<HeroImageBanner {...props} />);
    const link = html.slice(html.indexOf('<a '));
    expect(link).toContain('text-ahav2-label-lg!');
    expect(link).toContain('text-ahav2-button-secondary-text-default!');
  });

  it('supports authored alignment, styles, identifier and heading hierarchy', () => {
    const html = renderToStaticMarkup(
      <HeroImageBanner
        {...props}
        textAlignment="right"
        headingTag="h3"
        id="campaign"
        className="authored-style"
      />
    );
    expect(html).toContain('content-alignment-right');
    expect(html).toContain('authored-style');
    expect(html).toContain('id="campaign"');
    expect(html).toContain('<h3');
  });

  it('darkens the scrim towards the tint, defaulting to the Figma colour', () => {
    expect(renderToStaticMarkup(<HeroImageBanner {...props} />)).toContain(
      'style="--hero-tint:rgb(20 18 14)"'
    );
    const html = renderToStaticMarkup(<HeroImageBanner {...props} tint="#2a1f14" />);
    expect(html).toContain('style="--hero-tint:#2a1f14"');
    expect(html).toContain('color-mix(in_srgb,var(--hero-tint)_80%,transparent)');
  });

  it('renders incomplete content safely and omits empty published content', () => {
    expect(renderToStaticMarkup(<HeroImageBanner />)).toBe('');
    expect(
      renderToStaticMarkup(
        <HeroImageBanner heading={{ value: ' ' }} description={{ value: '<p>&nbsp;</p>' }} />
      )
    ).toBe('');
    const html = renderToStaticMarkup(<HeroImageBanner heading={props.heading} />);
    expect(html).toContain('Together for healthier hearts');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('<button');
  });

  it('omits unsafe media and actions and strips unsupported image attributes', () => {
    const html = renderToStaticMarkup(
      <HeroImageBanner
        heading={props.heading}
        image={{ value: { src: 'javascript:bad' } }}
        actions={[
          {
            id: 'unsafe',
            label: { value: 'Unsafe' },
            linkField: { value: { href: 'javascript:bad', text: 'Unsafe' } },
          },
        ]}
      />
    );
    expect(html).not.toContain('<img');
    expect(html).not.toContain('<button');
    const image = renderToStaticMarkup(
      <HeroImageBanner image={{ value: { src: '/safe.jpg', srcSet: 'javascript:bad', alt: '' } }} />
    );
    expect(image).not.toContain('javascript:');
    expect(image).toContain('alt=""');
  });

  it('clamps focal points and isolates new-tab destinations', () => {
    const html = renderToStaticMarkup(
      <HeroImageBanner
        {...props}
        focalPoint={{ x: 200, y: -5 }}
        actions={[
          {
            id: 'new-tab',
            label: { value: 'Visit AHA' },
            linkField: {
              value: { href: 'https://www.heart.org', text: 'Visit AHA', target: '_blank' },
            },
          },
        ]}
      />
    );
    expect(html).toContain('object-position:100% 0%');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it('retains editing placeholders for unconfigured CTAs', () => {
    const actions = [
      {
        id: 'empty',
        label: { value: '' },
        linkField: { value: { href: '' } },
        editingPlaceholder: '[Add call to action]',
      },
    ];
    expect(renderToStaticMarkup(<HeroImageBanner actions={actions} />)).toBe('');
    expect(renderToStaticMarkup(<HeroImageBanner actions={actions} isEditing />)).toContain(
      '[Add call to action]'
    );
  });
});

describe('Sitecore HeroImageBanner variant', () => {
  it('maps GraphQL fields, sanitizes rich text and forwards CMS configuration', () => {
    const html = renderToStaticMarkup(
      <SitecoreHero
        fields={{
          data: {
            datasource: {
              Heading: { jsonValue: { value: 'Together for healthier hearts' } },
              Description: {
                jsonValue: { value: '<p>Safe <strong>copy</strong><script>bad()</script></p>' },
              },
              Image: { jsonValue: props.image },
              FocalPointX: { jsonValue: { value: '70' } },
              CallToActionLeft: { jsonValue: { value: { href: '/learn', text: 'Learn' } } },
              CtaLeftVariant: { jsonValue: { value: 'Secondary' } },
              AdaptiveColor: { jsonValue: { value: '2a1f14' } },
            },
          },
        }}
        params={{
          FieldNames: 'HeroImageBanner',
          styles: 'content-alignment-right',
          RenderingIdentifier: 'hero',
        }}
        rendering={{ componentName: 'AhaContentBlock' }}
        page={fixturePage}
      />
    );
    expect(html).toContain('data-content-block="HeroImageBanner"');
    expect(html).toContain('content-alignment-right');
    expect(html).toContain('secondary-button');
    expect(html).toContain('href="/learn"');
    expect(html).toContain('object-position:70% 50%');
    expect(html).toContain('--hero-tint:#2a1f14');
    expect(html).toContain('<strong>copy</strong>');
    expect(html).not.toContain('<script');
  });

  it('keeps the default scrim when the Adaptive Color is not a hex colour', () => {
    const html = renderToStaticMarkup(
      <SitecoreHero
        fields={{
          data: {
            datasource: {
              Heading: { jsonValue: { value: 'Together for healthier hearts' } },
              AdaptiveColor: { jsonValue: { value: 'red;background:url(x)' } },
            },
          },
        }}
        params={{}}
        rendering={{ componentName: 'AhaContentBlock' }}
        page={fixturePage}
      />
    );
    expect(html).toContain('--hero-tint:rgb(20 18 14)');
    expect(html).not.toContain('url(x)');
  });

  it('handles a missing datasource in published and editing modes', () => {
    const base = { params: {}, rendering: { componentName: 'AhaContentBlock' }, page: fixturePage };
    expect(renderToStaticMarkup(<SitecoreHero {...base} />)).toBe('');
    expect(
      renderToStaticMarkup(
        <SitecoreHero
          {...base}
          page={{ ...fixturePage, mode: { ...fixturePage.mode, isEditing: true } }}
        />
      )
    ).toContain('Missing AHA Content Block Datasource');
  });
});
