import { renderToStaticMarkup } from 'react-dom/server';
import { LayoutServicePageState } from '@sitecore-content-sdk/nextjs';
import { describe, expect, it } from 'vitest';
import {
  Default,
  FooterIcons,
  StateSocials,
} from '@/components/features/Media/ImageList/ImageList';
import type {
  ImageListFields,
  ImageListProps,
} from '@/components/features/Media/ImageList/image-list.props';

const socialDatasource: ImageListFields = {
  children: {
    results: [
      {
        id: 'social',
        name: 'Facebook',
        ImageFile: {
          value: { src: '/facebook.svg', alt: '', width: 24, height: 24 },
        },
        ImageCaption: { value: 'Social media' },
        Link: { value: { href: 'https://facebook.com', target: '_BLANK' } },
        Icon: {
          jsonValue: {
            name: 'facebook-gray',
            url: '/sitecore/content/Heart/Icons/miscellaneous/social/facebook-gray',
            fields: {},
          },
        },
        AriaLabel: { value: 'American Heart Association on Facebook' },
      },
    ],
  },
};

const createProps = ({
  datasource = socialDatasource as ImageListFields | null,
  isEditing = false,
} = {}): ImageListProps => ({
  rendering: { componentName: 'ImageList' },
  params: { RenderingIdentifier: 'social-links' },
  fields: datasource ? { data: { datasource } } : undefined,
  page: {
    layout: {} as ImageListProps['page']['layout'],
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

describe('Image List rendering', () => {
  it('maps media and the safe General Link into Default without displaying the caption', () => {
    const html = renderToStaticMarkup(<Default {...createProps()} />);

    expect(html).toContain('data-image-list="Default"');
    expect(html).toContain('id="social-links"');
    expect(html).toContain('facebook.svg');
    expect(html).not.toContain('Social media');
    expect(html).toContain('href="https://facebook.com"');
    expect(html).toContain('target="_blank" rel="noopener noreferrer"');
    expect(html).toContain('aria-label="American Heart Association on Facebook"');
  });

  it('maps the icon picker and accessible name into FooterIcons', () => {
    const html = renderToStaticMarkup(<FooterIcons {...createProps()} />);

    expect(html).toContain('data-image-list="FooterIcons"');
    expect(html).toContain('data-aha-icon="miscellaneous/social/facebook-gray"');
    expect(html).toContain('aria-label="American Heart Association on Facebook"');
  });

  it('maps the heading, Rich Text description, caption and gray icon into StateSocials', () => {
    const html = renderToStaticMarkup(
      <StateSocials
        {...createProps({
          datasource: {
            ...socialDatasource,
            Heading: { value: 'Follow us' },
            Description: { value: '<p>Connect with <strong>your</strong> community</p>' },
          },
        })}
      />
    );

    expect(html).toContain('data-image-list="StateSocials"');
    expect(html).toContain('id="social-links"');
    expect(html).toContain('<h2');
    expect(html).toContain('<p>Connect with <strong>your</strong> community</p>');
    expect(html).not.toContain('&lt;p&gt;');
    expect(html).toContain('data-aha-icon="miscellaneous/social/facebook-gray"');
    expect(html).toContain('Social media');
  });

  it('keeps an authored non-social icon in StateSocials', () => {
    const html = renderToStaticMarkup(
      <StateSocials
        {...createProps({
          datasource: {
            children: {
              results: [
                {
                  id: 'arrow',
                  name: 'Facebook',
                  ImageFile: { value: {} },
                  ImageCaption: { value: 'Socials' },
                  Link: { value: { href: '/en/' } },
                  Icon: {
                    jsonValue: {
                      name: 'arrows-right',
                      url: '/en/Icons/Interface/Arrows/arrows-right',
                      fields: {},
                    },
                  },
                },
              ],
            },
          },
        })}
      />
    );

    expect(html).toContain('data-aha-icon="interface/arrows/arrows-right"');
    expect(html).toContain('Socials');
  });

  it('hides StateSocials accounts with missing, null, empty or unknown CMS icons outside editing', () => {
    for (const Icon of [
      undefined,
      null,
      { jsonValue: null },
      { jsonValue: { name: '', url: '', fields: {} } },
      { jsonValue: { name: 'unknown', url: '/Icons/unknown', fields: {} } },
    ]) {
      const props = createProps({
        datasource: {
          Heading: { jsonValue: { value: 'State Socials' } },
          Description: { jsonValue: { value: '<p>Updated CMS content</p>' } },
          children: {
            results: [
              null,
              {
                id: 'optional',
                ImageFile: { jsonValue: { value: {} } },
                ImageCaption: { jsonValue: { value: 'Facebook' } },
                Link: { jsonValue: { value: { href: '/social' } } },
                Icon,
              },
            ],
          },
        },
      });
      for (const isEditing of [false, true]) {
        props.page.mode.isEditing = isEditing;
        const html = renderToStaticMarkup(<StateSocials {...props} />);
        expect(html).toContain('State Socials');
        expect(html).toContain('<p>Updated CMS content</p>');
        if (isEditing) expect(html).toContain('Facebook');
        else {
          expect(html).not.toContain('Facebook');
          expect(html).not.toContain('<ul');
        }
        expect(html).not.toContain('<button');
        expect(html).not.toContain('data-aha-icon');
        expect(html).not.toContain('<img');
        expect(html).not.toContain('aria-hidden');
      }
      props.page.mode.isEditing = false;
      expect(renderToStaticMarkup(<Default {...props} />)).not.toContain('<li');
      expect(renderToStaticMarkup(<FooterIcons {...props} />)).not.toContain('<li');
    }
  });

  it('filters unsafe links and shows empty fields in Page Builder', () => {
    const unsafe = createProps({
      datasource: {
        children: {
          results: [
            {
              id: 'unsafe',
              ImageFile: { value: { src: '/safe.svg', alt: 'Safe image' } },
              Link: { value: { href: 'javascript:alert(1)' } },
            },
          ],
        },
      },
    });
    expect(renderToStaticMarkup(<Default {...unsafe} />)).not.toContain('javascript:');

    const editing = createProps({
      datasource: { children: { results: [{ id: 'empty', ImageFile: { value: { src: '' } } }] } },
      isEditing: true,
    });
    const editingHtml = renderToStaticMarkup(<Default {...editing} />);
    expect(editingHtml).toContain('data-image-list="Default"');
    expect(editingHtml).toContain('<ul');
  });
});
