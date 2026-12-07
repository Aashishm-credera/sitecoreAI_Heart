import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { ImageField } from '@sitecore-content-sdk/nextjs';
import {
  ContentBlock,
  SimpleBlock,
  Default,
  mapContentBlockFields,
  type ContentBlockProps,
} from '..';
import { sanitizeDescriptionHtml } from '@/components/foundation/rich-text/description-field';

const render = (props: ContentBlockProps = {}) => renderToStaticMarkup(<ContentBlock {...props} />);
const heading = { value: 'National Center' };
const description = { value: '<p>7272 Greenville Ave.<br />Dallas, TX 75231</p>' };
const image: ImageField = {
  value: { src: '/images/center.jpg', alt: 'National Center building', width: 320, height: 200 },
};
const cta = { value: { href: '/contact', text: 'Contact us' } };

describe('ContentBlock SimpleBlock', () => {
  it('exports the SimpleBlock variant and renders all four fields in reading order', () => {
    expect(SimpleBlock).toBe(ContentBlock);
    expect(SimpleBlock).not.toBe(Default);
    const html = render({
      HeadingField: heading,
      DescriptionField: description,
      ImageField: image,
      CTAField: cta,
    });
    expect(html).toContain('<h3');
    expect(html).toContain('National Center');
    expect(html).toContain(description.value);
    expect(html).toContain('src="/images/center.jpg"');
    expect(html).toContain('alt="National Center building"');
    expect(html).toContain('width="320"');
    expect(html).toContain('height="200"');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain('href="/contact"');
    expect(html.indexOf('<h3')).toBeLessThan(html.indexOf('<p>'));
    expect(html.indexOf('</p>')).toBeLessThan(html.indexOf('<img'));
    expect(html.indexOf('<img')).toBeLessThan(html.indexOf('<a '));
  });

  it('renders single-line headings as escaped plain text and honors heading hierarchy', () => {
    const html = render({
      HeadingField: { value: '<script>alert(1)</script> & services' },
      headingTag: 'h4',
      id: 'contact',
      className: 'custom-content',
    });
    expect(html).toContain('<h4');
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('<script>');
    expect(html).toContain('id="contact"');
    expect(html).toContain('custom-content');
    expect(html).not.toMatch(/aria-label|tabindex|role=/);
  });

  it.each([undefined, null, { value: '' }, { value: '  ' }])(
    'omits empty heading %j without omitting the description',
    (HeadingField) => {
      const html = render({ HeadingField, DescriptionField: description });
      expect(html).toContain(description.value);
      expect(html).not.toContain('<h3');
    }
  );

  it.each([undefined, null, { value: '' }, { value: ' ' }, { value: '<p><br />&nbsp;&#160;</p>' }])(
    'omits empty description %j without an empty wrapper',
    (DescriptionField) => {
      const html = render({ HeadingField: heading, DescriptionField });
      expect(html).toContain('National Center');
      expect(html).not.toContain('<p>');
      expect(html.match(/<div/g)).toHaveLength(1);
    }
  );

  it('handles all empty fields without rendering markup', () => {
    expect(render()).toBe('');
    expect(
      render({ HeadingField: null, DescriptionField: null, ImageField: null, CTAField: null })
    ).toBe('');
    expect(
      render({
        HeadingField: { value: ' ' },
        DescriptionField: { value: '<p><br /></p>' },
        ImageField: { value: {} },
        CTAField: { value: {} },
      })
    ).toBe('');
  });

  it('supports independent image-only and CTA-only instances', () => {
    expect(render({ ImageField: image })).toContain('<img');
    expect(render({ CTAField: cta })).toContain('Contact us');
    const html = renderToStaticMarkup(
      <>
        <ContentBlock HeadingField={heading} />
        <ContentBlock DescriptionField={description} />
      </>
    );
    expect(html.match(/data-content-block=/g)).toHaveLength(2);
    expect(html.match(/<h3/g)).toHaveLength(1);
  });

  it('preserves paragraphs, lists, emphasis, line breaks, and long copy through the existing renderer', () => {
    const value = `<p>${'LongUnbrokenWord'.repeat(80)}<br /><strong>Bold</strong><em>Emphasis</em></p><ul><li>Bullet</li></ul><ol><li>Step</li></ol>`;
    const html = render({ DescriptionField: { value } });
    expect(html).toContain(value);
    expect(html).not.toMatch(/truncate|line-clamp/);
    expect(html).toContain('min-w-0');
    expect(html).toContain('max-w-full');
  });

  it.each([
    'javascript:alert(1)',
    'data:text/html,bad',
    'vbscript:bad',
    '',
    ' ',
    'http://[invalid',
    'java\nscript:bad',
  ])('omits invalid CTA URL %s', (href) => {
    expect(render({ CTAField: { value: { href, text: 'Unsafe' } } })).toBe('');
  });

  it.each(['', ' ', undefined])('omits unlabeled CTA %s', (text) => {
    expect(render({ CTAField: { value: { href: '/contact', text } } })).toBe('');
  });

  it.each([
    '/contact',
    '#contact',
    'https://www.heart.org',
    'mailto:info@example.org',
    'tel:18002428721',
  ])('accepts safe CTA URL %s', (href) => {
    expect(render({ CTAField: { value: { href, text: 'Contact' } } })).toContain(`href="${href}"`);
  });

  it('secures new-tab CTA links without replacing their visible accessible name', () => {
    const html = render({
      CTAField: { value: { href: 'https://www.heart.org', text: 'Visit AHA', target: '_blank' } },
    });
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('aria-label="Visit AHA"');
  });

  it('normalizes reserved new-tab targets while preserving other authored targets', () => {
    const html = render({
      CTAField: { value: { href: 'https://www.heart.org', text: 'Visit AHA', target: ' _BLANK ' } },
    });
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(render({ CTAField: { value: { ...cta.value, target: '_self' } } })).toContain(
      'target="_self"'
    );
  });

  it.each([
    'javascript:bad',
    'data:image/svg+xml,bad',
    'mailto:someone@example.org',
    'tel:123',
    'http://[invalid',
    '',
    ' ',
  ])('omits invalid media source %s', (src) => {
    expect(render({ ImageField: { value: { src } } })).toBe('');
  });

  it('supports absolute media URLs and explicit decorative images', () => {
    const html = render({
      ImageField: { value: { src: 'https://www.heart.org/image.jpg', alt: '' } },
    });
    expect(html).toContain('alt=""');
    expect(html).not.toContain('role="img"');
    expect(render({ ImageField: { value: { src: '/image.jpg' } } })).toContain('alt=""');
  });

  it('forwards only approved media attributes rather than arbitrary datasource properties', () => {
    const html = render({
      ImageField: {
        value: { ...image.value, srcSet: '/unapproved.jpg 2x', className: 'unapproved-class' },
      } as ImageField,
    });
    expect(html).toContain('src="/images/center.jpg"');
    expect(html).not.toMatch(/srcSet|srcset|unapproved/);
  });

  it('retains empty fields for editing without throwing and keeps unsafe CTA/media omitted', () => {
    expect(
      render({ HeadingField: { value: '' }, DescriptionField: { value: '' }, isEditing: true })
    ).toContain('data-content-block="default"');
    expect(render({ isEditing: true })).toBe('');
    expect(
      render({ CTAField: { value: { href: 'javascript:bad', text: 'Unsafe' } }, isEditing: true })
    ).toBe('');
  });

  it('handles malformed primitive values at the field-value boundary', () => {
    expect(
      render({
        HeadingField: { value: 5 } as unknown as ContentBlockProps['HeadingField'],
        DescriptionField: { value: 5 } as unknown as ContentBlockProps['DescriptionField'],
      })
    ).toBe('');
    expect(
      render({ ImageField: { value: { src: '/image.jpg', alt: 3 } } as unknown as ImageField })
    ).toContain('alt=""');
  });
});

describe('frontend datasource mapping', () => {
  it.each([
    5,
    'invalid',
    [],
    { jsonValue: 5 },
    { jsonValue: [] },
    { jsonValue: null },
    { jsonValue: undefined },
  ])(
    'omits malformed fields %j without passing primitives to the shared field unwrapper',
    (invalidField) => {
      const fields = {
        Heading: invalidField,
        Description: invalidField,
        Image: invalidField,
        CTA: invalidField,
      } as unknown as Parameters<typeof mapContentBlockFields>[0];
      expect(render(mapContentBlockFields(fields, sanitizeDescriptionHtml))).toBe('');
    }
  );
  it('maps all four flat fields and preserves editing metadata while sanitizing rich text', () => {
    const descriptionWithMetadata = { ...description, metadata: { fieldId: 'description-id' } };
    const props = mapContentBlockFields(
      { Heading: heading, Description: descriptionWithMetadata, Image: image, CTA: cta },
      sanitizeDescriptionHtml
    );
    expect(props).toEqual({
      HeadingField: heading,
      DescriptionField: descriptionWithMetadata,
      ImageField: image,
      CTAField: cta,
    });
    expect(render(props)).toContain('National Center');
  });

  it('maps GraphQL jsonValue fields without changing the content model', () => {
    const props = mapContentBlockFields(
      {
        data: {
          datasource: {
            Heading: { jsonValue: heading },
            Description: { jsonValue: description },
            Image: { jsonValue: image },
            CTA: { jsonValue: cta },
          },
        },
      },
      sanitizeDescriptionHtml
    );
    expect(render(props)).toContain(description.value);
    expect(props.ImageField).toBe(image);
    expect(props.CTAField).toBe(cta);
  });

  it.each([undefined, null, {}, { data: {} }, { data: { datasource: {} } }])(
    'handles absent datasource %j',
    (fields) => {
      expect(render(mapContentBlockFields(fields, sanitizeDescriptionHtml))).toBe('');
    }
  );

  it('normalizes malformed descriptions before passing them to the required sanitizer', () => {
    const props = mapContentBlockFields(
      { Description: { value: 42 } } as unknown as Parameters<typeof mapContentBlockFields>[0],
      sanitizeDescriptionHtml
    );
    expect(props.DescriptionField?.value).toBe('');
    expect(render(props)).toBe('');
  });

  it('uses the existing sanitizer to remove executable markup, event handlers, and encoded unsafe URLs', () => {
    const props = mapContentBlockFields(
      {
        Description: {
          value:
            '<p onclick="bad()">Safe <strong>copy</strong><script>bad()</script><img src=x onerror=bad() /><a href="java&#115;cript:alert(1)" onclick="bad()">Unsafe</a><a href="https://www.heart.org" target="_blank">AHA</a></p>',
        },
      },
      sanitizeDescriptionHtml
    );
    const html = render(props);
    expect(html).toContain('<strong>copy</strong>');
    expect(html).toContain('<a>Unsafe</a>');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).not.toMatch(/onclick|onerror|<script|<img|javascript:|java&#115;/);
  });
});
