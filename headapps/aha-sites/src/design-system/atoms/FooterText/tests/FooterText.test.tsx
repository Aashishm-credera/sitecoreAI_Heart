import { sanitizeDescriptionHtml } from '@/components/foundation/rich-text/description-field';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { FooterText } from '..';
import { DescriptionText } from '@/design-system/atoms/DescriptionText';

describe('Footer Text composition', () => {
  it('sanitizes footer rich text in published and editing modes', () => {
    for (const isEditing of [false, true]) {
      const html = renderToStaticMarkup(
        <FooterText
          sanitizeDescription={sanitizeDescriptionHtml}
          isEditing={isEditing}
          DescriptionField={{
            value:
              '<p>Legal <strong>notice</strong><a href="javascript:evil" onclick="evil()">Unsafe</a><script>alert(1)</script><a href="https://www.heart.org" target="_blank">Policy</a></p>',
          }}
        />
      );
      expect(html).toContain('text-body-xs');
      expect(html).toContain('text-aha-text-default-quaternary');
      expect(html).not.toContain(' text-(--aha-text-default-secondary)');
      expect(html).toContain('<strong>notice</strong>');
      expect(html).not.toContain('javascript:');
      expect(html).not.toContain('onclick');
      expect(html).not.toContain('<script');
      expect(html).toContain('rel="noopener noreferrer"');
    }
  });
  it('keeps existing size variants and optional class/id behavior', () => {
    for (const [size, scale] of [
      ['l', 'lg'],
      ['m', 'md'],
      ['s', 'sm'],
    ] as const)
      expect(
        renderToStaticMarkup(
          <DescriptionText
            DescriptionField={{ value: '<p>Copy</p>' }}
            size={size}
            id="copy"
            className="custom"
          />
        )
      ).toContain(`text-body-${scale}`);
    expect(
      renderToStaticMarkup(
        <FooterText sanitizeDescription={sanitizeDescriptionHtml} DescriptionField={{}} />
      )
    ).toBe('');
    expect(renderToStaticMarkup(<FooterText sanitizeDescription={sanitizeDescriptionHtml} />)).toBe(
      ''
    );
    expect(
      renderToStaticMarkup(
        <FooterText
          sanitizeDescription={sanitizeDescriptionHtml}
          DescriptionField={{ value: '' }}
        />
      )
    ).toBe('');
  });
});
