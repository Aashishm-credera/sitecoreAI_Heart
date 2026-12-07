import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Default } from '..';
import type { DefaultProps } from '..';

const fields: DefaultProps = {
  image: { value: { src: '/photo.jpg', alt: 'A person walking', width: 1000, height: 800 } },
  heading: { value: 'Healthy hearts' },
  description: { value: '<p>Find practical support.</p>' },
  actions: [{ id: 'explore', label: { value: 'Explore resources' }, variant: 'secondary' }],
};

describe('Media + Content default', () => {
  it('renders editable fields, image alt text and a native action button', () => {
    const html = renderToStaticMarkup(<Default {...fields} id="heart-health" />);
    expect(html).toContain('id="heart-health"');
    expect(html).toContain('data-media-content="Default"');
    expect(html).toContain('<h2');
    expect(html).toContain('Healthy hearts');
    expect(html).toContain('<p>Find practical support.</p>');
    expect(html).toContain('alt="A person walking"');
    expect(html).toContain('<button');
    expect(html).toContain('type="button"');
    expect(html).toContain('secondary-button');
    expect(html).toContain('Explore resources');
    expect(html).not.toContain('<a');
  });

  it('keeps the image first in reading order with either desktop orientation', () => {
    for (const imagePosition of ['left', 'right'] as const) {
      const html = renderToStaticMarkup(<Default {...fields} imagePosition={imagePosition} />);
      expect(html.indexOf('<figure')).toBeLessThan(html.indexOf('<h2'));
      expect(/[\s"]content-alignment-left[\s"]/.test(html)).toBe(imagePosition === 'right');
    }
  });

  it('keys image position and background off classes so Page Builder can swap them live', () => {
    const html = renderToStaticMarkup(
      <Default {...fields} className="content-alignment-left content-block-background-color-grey" />
    );
    expect(html).toContain('lg:[.content-alignment-left_&amp;]:order-last');
    expect(html).toContain('[&amp;.content-block-background-color-grey]:bg-');
    expect(html).toContain('content-alignment-left content-block-background-color-grey');
  });

  it('keeps the focal point in frame when the image is cropped', () => {
    const html = renderToStaticMarkup(<Default {...fields} focalPoint={{ x: 20, y: 75 }} />);
    expect(html).toContain('object-position:20% 75%');
  });

  it('leaves link CTAs inline-editable in Page Builder, with a placeholder when empty', () => {
    const html = renderToStaticMarkup(
      <Default
        heading={fields.heading}
        isEditing
        actions={[
          {
            id: 'left',
            label: { value: 'Learn more' },
            linkField: { value: { href: '/learn', text: 'Learn more' } },
          },
          {
            id: 'right',
            label: { value: '' },
            linkField: { value: { href: '' } },
            editingPlaceholder: '[Add call to action]',
          },
        ]}
      />
    );
    expect(html).toContain('href="/learn"');
    expect(html).toContain('[Add call to action]');
    expect(html).not.toContain('aria-disabled=');
    expect(
      renderToStaticMarkup(
        <Default
          heading={fields.heading}
          actions={[
            {
              id: 'right',
              label: { value: '' },
              linkField: { value: { href: '' } },
              editingPlaceholder: '[Add call to action]',
            },
          ]}
        />
      )
    ).not.toContain('[Add call to action]');
  });

  it('allows the CMS consumer to choose background, heading level and button styling', () => {
    const html = renderToStaticMarkup(
      <Default
        {...fields}
        headingTag="h3"
        background="tertiary"
        actions={[{ id: 'next', label: { value: 'Next' }, variant: 'tertiary', disabled: true }]}
      />
    );
    expect(html).toContain('<h3');
    expect(html).toContain('content-block-background-color-tertiary');
    expect(html).toContain('tertiary-button');
    expect(html).toContain('disabled=""');
  });

  it('omits empty published content and individual optional fields', () => {
    expect(renderToStaticMarkup(<Default />)).toBe('');
    expect(
      renderToStaticMarkup(
        <Default
          heading={{ value: ' ' }}
          description={{ value: '<p>&nbsp;</p>' }}
          actions={[{ id: 'empty', label: { value: '' } }]}
        />
      )
    ).toBe('');
    const html = renderToStaticMarkup(<Default heading={fields.heading} />);
    expect(html).toContain('Healthy hearts');
    expect(html).not.toContain('<figure');
    expect(html).not.toContain('<button');
    expect(html).toContain('data-has-media="false"');
  });

  it('accepts empty editing fields and prevents CTA activation', () => {
    const html = renderToStaticMarkup(
      <Default {...fields} heading={{ value: '' }} description={{ value: '' }} isEditing />
    );
    expect(html).toContain('data-media-content="Default"');
    expect(html).toContain('disabled=""');
  });

  it('rejects unsafe image sources and forwards only supported media attributes', () => {
    expect(
      renderToStaticMarkup(<Default image={{ value: { src: 'javascript:alert(1)' } }} />)
    ).toBe('');
    const html = renderToStaticMarkup(
      <Default image={{ value: { src: '/safe.jpg', srcSet: 'javascript:alert(1)', alt: '' } }} />
    );
    expect(html).toContain('alt=""');
    expect(html).not.toContain('srcSet');
    expect(html).not.toContain('javascript:');
  });

  it('escapes plain heading text and retains the complete long CTA label', () => {
    const label = 'A long action label '.repeat(30);
    const html = renderToStaticMarkup(
      <Default
        heading={{ value: '<script>alert(1)</script>' }}
        actions={[{ id: 'long', label: { value: label } }]}
      />
    );
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('<script>');
    expect(html).toContain(label);
    expect(html).not.toMatch(/truncate|line-clamp|text-ellipsis/);
  });
});
