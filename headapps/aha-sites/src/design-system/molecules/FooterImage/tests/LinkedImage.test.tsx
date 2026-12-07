import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Image } from '@sitecore-content-sdk/nextjs';
import { FooterImage } from '..';
const image = <Image field={{ value: { src: '/mark.svg', alt: 'Trusted partner' } }} />;

describe('FooterImage linked media composition', () => {
  it('preserves the unlinked image, crop, caption, layout and tooltip behavior', () => {
    const html = renderToStaticMarkup(
      <FooterImage
        image={image}
        aspectRatio="16:9"
        fullWidth
        align="left"
        caption="Partner caption"
        tooltipText="Partner details"
        id="mark"
        className="custom"
      >
        <span>Author tools</span>
      </FooterImage>
    );
    expect(html).toContain('<figure id="mark"');
    expect(html).toContain('aspect-16/9');
    expect(html).toContain('image-align-left');
    expect(html).toContain('Partner caption');
    expect(html).toContain('Image information');
    expect(html).toContain('Author tools');
  });
  it('wraps only the image in a secure link and preserves caption reading order', () => {
    const html = renderToStaticMarkup(
      <FooterImage
        image={image}
        link={{ href: 'https://www.heart.org', target: '_BLANK' }}
        linkLabel="Partner information"
        caption="Caption"
      />
    );
    expect(html).toContain('aria-label="Partner information"');
    expect(html).toContain('target="_blank" rel="noopener noreferrer"');
    expect(html.indexOf('</a>')).toBeLessThan(html.indexOf('<figcaption'));
    expect(html).toContain('focus-visible:outline-2');
  });
  it('keeps a cropped linked image focusable across its full frame', () => {
    const html = renderToStaticMarkup(
      <FooterImage
        image={image}
        aspectRatio="5:4"
        link={{ href: '/partner' }}
        linkLabel="Partner"
      />
    );
    expect(html).toContain('absolute inset-0');
  });

  it('supports modal actions and leaves unsafe or unnamed actions unlinked', () => {
    expect(
      renderToStaticMarkup(
        <FooterImage image={image} link={{ modalId: 'partner' }} linkLabel="Partner" />
      )
    ).toContain('aria-haspopup="dialog"');
    for (const linkLabel of [undefined, '', ' '])
      expect(
        renderToStaticMarkup(
          <FooterImage image={image} link={{ href: '/' }} linkLabel={linkLabel} />
        )
      ).not.toContain('<a');
    expect(
      renderToStaticMarkup(
        <FooterImage image={image} link={{ href: 'javascript:evil' }} linkLabel="Partner" />
      )
    ).not.toContain('<a');
    expect(
      renderToStaticMarkup(<FooterImage image={null} link={{ href: '/' }} linkLabel="Partner" />)
    ).not.toContain('<a');
  });
});
