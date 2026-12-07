import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  Default,
  HeroImageBanner,
  ImageBanner,
  SimpleBlock,
} from '@/components/features/PageContent/AhaContentBlock/AhaContentBlock';
import type { AhaContentBlockProps } from '@/components/features/PageContent/AhaContentBlock/aha-content-block.props';
import { fixturePage } from '@/design-system/organisms/GlobalFooter/stories/footer.fixtures';

const datasource = {
  Heading: { value: 'National Center' },
  Description: { value: '<p>7272 Greenville Ave.<br />Dallas, TX 75231</p>' },
  Image: { value: { src: '/center.jpg', alt: 'National Center building' } },
  CallToActionLeft: { value: { href: '/contact', text: 'Contact our team' } },
};

function render(fields: AhaContentBlockProps['fields'], isEditing = false) {
  return renderToStaticMarkup(
    <SimpleBlock
      fields={fields}
      params={{ RenderingIdentifier: 'national-center', styles: '  authored-style  ' }}
      rendering={{ componentName: 'AhaContentBlock' }}
      page={{ ...fixturePage, mode: { ...fixturePage.mode, isEditing } }}
    />
  );
}

describe('AhaContentBlock Sitecore adapter', () => {
  it('renders the media layout for Default even without style picks', () => {
    const html = renderToStaticMarkup(
      <Default
        fields={datasource}
        params={{ FieldNames: 'Default' }}
        rendering={{ componentName: 'AhaContentBlock' }}
        page={fixturePage}
      />
    );
    expect(html).toContain('data-media-content="Default"');
    expect(html).not.toMatch(/[\s"]content-alignment-left[\s"]/);
    expect(html).not.toMatch(/[\s"]content-block-background-color-grey[\s"]/);
  });

  it('keeps the new backend payload on the media layout', () => {
    const html = renderToStaticMarkup(
      <Default
        fields={{
          ...datasource,
          CallToActionLeft: { value: { href: '/numbers', text: 'Learn Your Numbers' } },
          CtaLeftVariant: { value: 'Primary' },
        }}
        params={{
          FieldNames: 'Default',
          styles: 'content-alignment-left content-block-background-color-grey',
        }}
        rendering={{ componentName: 'AhaContentBlock' }}
        page={fixturePage}
      />
    );
    expect(html).toContain('data-media-content="Default"');
    expect(html).toContain('href="/numbers"');
    expect(html).toContain('component content-alignment-left content-block-background-color-grey"');
  });

  it('keeps the backend unsafe-link author hint with sanitized output', () => {
    const html = render({ Description: { value: '<a href="javascript:bad()">Unsafe</a>' } }, true);
    expect(html).toContain('A link has a destination that is not allowed');
    expect(html).not.toContain('href="javascript:');
  });

  it.each([
    datasource,
    {
      data: {
        datasource: Object.fromEntries(
          Object.entries(datasource).map(([name, field]) => [name, { jsonValue: field }])
        ),
      },
    },
  ])('renders only Heading and Description from flat and GraphQL datasources', (fields) => {
    const html = render(fields);
    expect(html).toContain('data-content-block="default"');
    expect(html).toContain('National Center');
    expect(html).toContain(datasource.Description.value);
    expect(html).not.toContain('<img');
    expect(html).not.toContain('/center.jpg');
    expect(html).not.toContain('href="/contact"');
    expect(html).not.toContain('Contact our team');
    expect(html).toContain('id="national-center"');
    expect(html).toContain('authored-style');
  });

  it.each([undefined, {}, { data: {} }, { data: { datasource: {} } }])(
    'omits missing data in preview and offers an editing hint for %j',
    (fields) => {
      expect(render(fields)).toBe('');
      expect(render(fields, true)).toContain('Missing AHA Content Block Datasource');
    }
  );

  it('retains empty authored text fields in editing mode', () => {
    const fields = { Heading: { value: '' }, Description: { value: '' } };
    expect(render(fields)).toBe('');
    expect(render(fields, true)).toContain('data-content-block="default"');
  });

  it.each([false, true])('sanitizes rich text at the adapter boundary (editing: %s)', (editing) => {
    const html = render(
      {
        Description: {
          value:
            '<p onclick="bad()">Safe <strong>copy</strong><script>bad()</script><a href="javascript:bad()">Unsafe</a></p>',
        },
      },
      editing
    );
    expect(html).toContain('<strong>copy</strong>');
    expect(html).toContain('<a>Unsafe</a>');
    expect(html).not.toMatch(/onclick|<script|javascript:/);
  });

  it.each([
    ['Default', Default, true],
    ['HeroImageBanner', HeroImageBanner, true],
    ['ImageBanner', ImageBanner, true],
    ['SimpleBlock', SimpleBlock, false],
  ])('asks for an image in Page Builder on %s: %s', (_name, Variant, asksForImage) => {
    const renderVariant = (isEditing: boolean) =>
      renderToStaticMarkup(
        <Variant
          fields={{ Heading: { value: 'Heading' }, Image: { value: {} } }}
          params={{}}
          rendering={{ componentName: 'AhaContentBlock' }}
          page={{ ...fixturePage, mode: { ...fixturePage.mode, isEditing } }}
        />
      );
    const hint = 'Select an Image in the Content Block fields';
    expect(renderVariant(true).includes(hint)).toBe(asksForImage);
    expect(renderVariant(false)).not.toContain(hint);
  });
});
