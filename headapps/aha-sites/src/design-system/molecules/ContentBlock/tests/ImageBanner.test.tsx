import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ImageBanner } from '..';
import type { ImageBannerProps } from '..';
import { ImageBanner as SitecoreBanner } from '@/components/features/PageContent/AhaContentBlock/AhaContentBlock';
import { fixturePage } from '@/design-system/organisms/GlobalFooter/stories/footer.fixtures';

const props: ImageBannerProps = {
  heading: { value: 'Together for healthier hearts' },
  description: { value: '<p>Explore our <strong>resources</strong>.</p>' },
  image: {
    value: { src: '/hero.jpg', alt: 'Friends supporting each other', width: 1600, height: 600 },
  },
  action: {
    id: 'learn',
    label: { value: 'Learn more' },
    linkField: { value: { href: '/learn', text: 'Learn more' } },
  },
};

describe('ImageBanner', () => {
  it('exports a Content Block variant with readable fields, media and a CTA link', () => {
    const html = renderToStaticMarkup(<ImageBanner {...props} />);
    expect(html).toContain('data-content-block="ImageBanner"');
    expect(html).toContain('Together for healthier hearts');
    expect(html).toContain('<strong>resources</strong>');
    expect(html).toContain('alt="Friends supporting each other"');
    expect(html.match(/<a /g)).toHaveLength(1);
    expect(html).toContain('href="/learn"');
    expect(html).not.toContain('<button');
  });

  it('keeps actions without a link as native buttons', () => {
    const html = renderToStaticMarkup(
      <ImageBanner action={{ id: 'open', label: { value: 'Open form' } }} />
    );
    expect(html).toContain('type="button"');
    expect(html).toContain('Open form');
  });

  it('supports authored alignment, styles, identifier and heading hierarchy', () => {
    const html = renderToStaticMarkup(
      <ImageBanner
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
    expect(renderToStaticMarkup(<ImageBanner {...props} />)).toContain(
      'style="--image-banner-tint:#615647"'
    );
    const html = renderToStaticMarkup(<ImageBanner {...props} tint="#2a1f14" />);
    expect(html).toContain('style="--image-banner-tint:#2a1f14"');
    expect(html).toContain('color-mix(in_srgb,var(--image-banner-tint)_80%,transparent)');
  });

  it('renders incomplete content safely and omits empty published content', () => {
    expect(renderToStaticMarkup(<ImageBanner />)).toBe('');
    expect(
      renderToStaticMarkup(
        <ImageBanner heading={{ value: ' ' }} description={{ value: '<p>&nbsp;</p>' }} />
      )
    ).toBe('');
    const html = renderToStaticMarkup(<ImageBanner heading={props.heading} />);
    expect(html).toContain('Together for healthier hearts');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('<button');
  });

  it('omits unsafe media and actions and strips unsupported image attributes', () => {
    const html = renderToStaticMarkup(
      <ImageBanner
        heading={props.heading}
        image={{ value: { src: 'javascript:bad' } }}
        action={{
          id: 'unsafe',
          label: { value: 'Unsafe' },
          linkField: { value: { href: 'javascript:bad', text: 'Unsafe' } },
        }}
      />
    );
    expect(html).not.toContain('<img');
    expect(html).not.toContain('<button');
    const image = renderToStaticMarkup(
      <ImageBanner image={{ value: { src: '/safe.jpg', srcSet: 'javascript:bad', alt: '' } }} />
    );
    expect(image).not.toContain('javascript:');
    expect(image).toContain('alt=""');
  });

  it('clamps focal points and isolates new-tab destinations', () => {
    const html = renderToStaticMarkup(
      <ImageBanner
        {...props}
        focalPoint={{ x: 200, y: -5 }}
        action={{
          id: 'new-tab',
          label: { value: 'Visit AHA' },
          linkField: {
            value: { href: 'https://www.heart.org', text: 'Visit AHA', target: '_blank' },
          },
        }}
      />
    );
    expect(html).toContain('object-position:100% 0%');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it('retains editing placeholders for unconfigured CTAs', () => {
    const action = {
      id: 'empty',
      label: { value: '' },
      linkField: { value: { href: '' } },
      editingPlaceholder: '[Add call to action]',
    };
    expect(renderToStaticMarkup(<ImageBanner action={action} />)).toBe('');
    expect(renderToStaticMarkup(<ImageBanner action={action} isEditing />)).toContain(
      '[Add call to action]'
    );
  });
});

describe('Sitecore ImageBanner variant', () => {
  it('maps GraphQL fields, sanitizes rich text and forwards CMS configuration', () => {
    const html = renderToStaticMarkup(
      <SitecoreBanner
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
              CallToActionRight: { jsonValue: { value: { href: '/other', text: 'Other CTA' } } },
              CtaLeftVariant: { jsonValue: { value: 'Secondary' } },
              AdaptiveColor: { jsonValue: { value: '2a1f14' } },
            },
          },
        }}
        params={{
          FieldNames: 'ImageBanner',
          styles: 'content-alignment-right',
          RenderingIdentifier: 'hero',
        }}
        rendering={{ componentName: 'AhaContentBlock' }}
        page={fixturePage}
      />
    );
    expect(html).toContain('data-content-block="ImageBanner"');
    expect(html).toContain('content-alignment-right');
    expect(html).toContain('secondary-button');
    expect(html.match(/<a /g)).toHaveLength(1);
    expect(html).toContain('href="/learn"');
    expect(html).not.toContain('Other CTA');
    expect(html).toContain('object-position:70% 50%');
    expect(html).toContain('--image-banner-tint:#2a1f14');
    expect(html).toContain('<strong>copy</strong>');
    expect(html).not.toContain('<script');
  });

  it('keeps the default scrim when the Adaptive Color is not a hex colour', () => {
    const html = renderToStaticMarkup(
      <SitecoreBanner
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
    expect(html).toContain('--image-banner-tint:#615647');
    expect(html).not.toContain('url(x)');
  });

  const renderEditing = (datasource: Record<string, unknown>, isEditing = true) =>
    renderToStaticMarkup(
      <SitecoreBanner
        fields={{ Heading: { value: 'Together for healthier hearts' }, ...datasource }}
        params={{}}
        rendering={{ componentName: 'AhaContentBlock' }}
        page={{ ...fixturePage, mode: { ...fixturePage.mode, isEditing } }}
      />
    );

  it('tells authors the right call to action is not displayed', () => {
    const hint = 'The Right Call to Action is not displayed';
    const image = { Image: { value: { src: '/media/banner.jpg' } } };
    expect(
      renderEditing({
        ...image,
        CallToActionRight: { value: { href: '/other', text: 'Other CTA' } },
      })
    ).toContain(hint);
    expect(renderEditing({ ...image, CallToActionRight: { value: { href: '' } } })).not.toContain(
      hint
    );
  });

  it('handles a missing datasource in published and editing modes', () => {
    const base = { params: {}, rendering: { componentName: 'AhaContentBlock' }, page: fixturePage };
    expect(renderToStaticMarkup(<SitecoreBanner {...base} />)).toBe('');
    expect(
      renderToStaticMarkup(
        <SitecoreBanner
          {...base}
          page={{ ...fixturePage, mode: { ...fixturePage.mode, isEditing: true } }}
        />
      )
    ).toContain('Missing AHA Content Block Datasource');
  });
});
