import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Default, FooterIcons, ImageList, StateSocials } from '..';
import type { ImageListItem } from '..';
const image = {
  value: {
    src: '/logos/partner/sectigo/default.svg',
    alt: 'Secured by Sectigo',
    width: 132,
    height: 64,
  },
};
const item: ImageListItem = { id: 'sectigo', image };

describe('Image List', () => {
  it('renders StateSocials labels as native buttons using the visible text as their name', () => {
    const html = renderToStaticMarkup(
      <StateSocials
        heading={{ value: 'California' }}
        description={{ value: 'Connect with your community' }}
        items={[
          {
            ...item,
            icon: 'miscellaneous/social/facebook',
            caption: { value: 'Facebook' },
            ariaLabel: 'An unrelated override must not replace the visible text',
            link: { href: '/california' },
          },
          {
            id: 'icon',
            icon: 'miscellaneous/social/instagram-gray',
            caption: { value: 'Instagram' },
            link: { modalId: 'cross-domain' },
          },
        ]}
      />
    );
    expect(html).toContain('data-image-list="StateSocials"');
    expect(html).toContain('<h2');
    expect(html).toContain('California');
    expect(html).toContain('Connect with your community');
    expect(html.match(/<button /g)).toHaveLength(2);
    expect(html).toContain('type="button"');
    expect(html).toContain('aria-haspopup="dialog"');
    expect(html).toContain('Facebook');
    expect(html).toContain('Instagram');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('data-aha-icon="miscellaneous/social/facebook-gray"');
    expect(html).toContain('data-aha-icon="miscellaneous/social/instagram-gray"');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('aria-label=');
    expect(html).not.toContain('<a ');
  });

  it('omits incomplete StateSocials items and unsafe actions in published mode', () => {
    const valid = { ...item, caption: { value: 'Facebook' }, link: { href: '/social' } };
    for (const invalid of [
      { ...valid, caption: { value: ' ' } },
      { ...valid, caption: undefined },
      { ...valid, link: undefined },
      { ...valid, link: { href: 'javascript:alert(1)' } },
      { ...valid, link: { modalId: ' ' } },
    ]) {
      expect(renderToStaticMarkup(<StateSocials items={[invalid]} />)).toBe('');
    }
    const html = renderToStaticMarkup(<StateSocials items={[valid]} />);
    expect(html).toContain('<button');
    expect(html).not.toContain('<h2');
  });

  it('hides unconfigured accounts live but keeps them editable without inferring icons', () => {
    for (const isEditing of [false, true]) {
      for (const image of [
        undefined,
        { value: {} },
        { value: { src: '' } },
        { value: { src: 'data:image/png,test' } },
      ]) {
        const html = renderToStaticMarkup(
          <StateSocials
            isEditing={isEditing}
            items={[
              { id: 'no-icon', image, caption: { value: 'Facebook' }, link: { href: '/social' } },
            ]}
          />
        );
        if (isEditing) expect(html).toContain('Facebook');
        else expect(html).toBe('');
        expect(html).not.toContain('<button');
        expect(html).not.toContain('data-aha-icon');
        expect(html).not.toContain('<img');
        expect(html).not.toContain('aria-hidden');
        expect(html).not.toContain('data:image');
      }
    }
  });

  it('uses the authored image when no registry icon is configured', () => {
    const html = renderToStaticMarkup(
      <StateSocials
        items={[{ ...item, caption: { value: 'Facebook' }, link: { href: '/social' } }]}
      />
    );
    expect(html).toContain('<img');
    expect(html).toContain('alt=""');
    expect(html).not.toContain('data-aha-icon');
  });

  it('renders StateSocials items without a button in Page Builder so captions stay editable', () => {
    const html = renderToStaticMarkup(
      <StateSocials
        isEditing
        heading={{ value: '', metadata: { fieldId: 'heading' } }}
        items={[
          {
            id: 'empty',
            image: { value: { src: '' } },
            caption: { value: '', metadata: { fieldId: 'caption' } },
          },
        ]}
      />
    );
    expect(html).toContain('data-image-list="StateSocials"');
    expect(html).toContain('<ul');
    expect(html).not.toContain('<button');
    expect(html).not.toContain('aria-disabled="');
  });

  it('renders compact Default media and optional secure link without a caption', () => {
    const html = renderToStaticMarkup(
      <Default
        id="marks"
        className="custom"
        heading={{ value: 'Partners' }}
        description={{ value: 'Trusted organizations' }}
        items={[
          {
            ...item,
            caption: { value: 'Certification' },
            link: { href: 'https://www.heart.org', target: '_BLANK' },
          },
        ]}
      />
    );
    expect(html).toContain('data-image-list="Default"');
    expect(html).toContain('id="marks"');
    expect(html).toContain('Partners');
    expect(html).toContain('Trusted organizations');
    expect(html).toContain('gap-aha-spacing-gap-2xl');
    expect(html).toContain('<ul');
    expect(html).toContain('width="132"');
    expect(html).toContain('height="64"');
    expect(html).toContain('style="width:132px;height:64px"');
    expect(html).not.toContain('<figcaption');
    expect(html).not.toContain('Certification');
    expect(html).toContain('aria-label="Secured by Sectigo"');
    expect(html).toContain('target="_blank" rel="noopener noreferrer"');
  });
  it('uses the transformed media dimensions for compact footer marks', () => {
    const html = renderToStaticMarkup(
      <Default
        items={[
          {
            id: 'partner',
            image: {
              value: {
                src: 'https://media.example.org/partner.svg?w=56&h=28',
                width: 96,
                height: 48,
              },
            },
          },
        ]}
      />
    );

    expect(html).toContain('style="width:56px;height:28px"');
  });
  it('supports Footer Icons, modal actions and authored accessibility labels', () => {
    const html = renderToStaticMarkup(
      <FooterIcons
        items={[
          {
            ...item,
            caption: { value: 'Social label is not displayed' },
            ariaLabel: 'Security information',
            link: { modalId: 'security' },
          },
        ]}
      />
    );
    expect(html).toContain('data-image-list="FooterIcons"');
    expect(html).toContain(
      'gap-aha-spacing-gap-md md:max-w-[10.75rem] lg:max-w-[11.0625rem] xl:max-w-[12.25rem]'
    );
    expect(html).toContain('aria-haspopup="dialog"');
    expect(html).toContain('aria-label="Security information"');
    expect(html).not.toContain('Social label is not displayed');
  });
  it('omits missing/unsafe media and empty lists', () => {
    for (const items of [
      [],
      [{ id: 'empty' }],
      [{ id: 'unsafe', image: { value: { src: 'data:image/png,test' } } }],
    ])
      expect(renderToStaticMarkup(<ImageList items={items} />)).toBe('');
  });
  it('uses an existing glyph without requiring duplicate image media', () => {
    const html = renderToStaticMarkup(
      <FooterIcons
        items={[
          {
            id: 'facebook',
            icon: 'miscellaneous/social/facebook-gray',
            ariaLabel: 'Facebook',
            link: { href: 'https://www.facebook.com', target: '_blank' },
          },
        ]}
      />
    );
    expect(html).toContain('data-aha-icon="miscellaneous/social/facebook-gray"');
    expect(html).toContain('data-size="md"');
    expect(html).toContain('aria-label="Facebook"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).not.toContain('<img');
  });
  it('keeps optional headings and editing fields without empty lists', () => {
    expect(
      renderToStaticMarkup(<ImageList items={[]} heading={{ value: 'Partners' }} />)
    ).not.toContain('<ul');
    expect(
      renderToStaticMarkup(
        <ImageList items={[]} heading={{ value: '' }} description={{ value: ' ' }} />
      )
    ).toBe('');
    const html = renderToStaticMarkup(
      <ImageList items={[]} heading={{ value: '' }} description={{ value: '' }} isEditing />
    );
    expect(html).toContain('data-image-list=');
    expect(html).not.toContain('<ul');
  });

  it('keeps an empty image field available to Page Builder', () => {
    const html = renderToStaticMarkup(
      <ImageList
        variant="Default"
        isEditing
        items={[{ id: 'editable', image: { value: { src: '' } } }]}
      />
    );

    expect(html).toContain('data-image-list="Default"');
    expect(html).toContain('<ul');
    expect(html).toContain('<li');
  });
  it('handles field objects without values and strips unapproved media attributes', () => {
    expect(renderToStaticMarkup(<ImageList items={[]} heading={{}} description={{}} />)).toBe('');
    const html = renderToStaticMarkup(
      <ImageList
        items={[
          { ...item, caption: {}, image: { value: { ...image.value, srcSet: 'javascript:evil' } } },
        ]}
      />
    );
    expect(html).not.toContain('srcSet');
    expect(html).not.toContain('javascript:');
    expect(html).toContain('Secured by Sectigo');
  });

  it('renders unlinked/decorative images and omits empty captions', () => {
    const html = renderToStaticMarkup(
      <ImageList
        items={[
          {
            id: 'decorative',
            image: { value: { src: '/mark.svg' } },
            caption: { value: ' ' },
            link: { href: '/mark' },
          },
          { id: 'bad-alt', image: { value: { src: '/mark.svg', alt: 42 } } },
        ]}
      />
    );
    expect(html).not.toContain('<a');
    expect(html).not.toContain('<figcaption');
    expect(html).toContain('alt=""');
  });
});
