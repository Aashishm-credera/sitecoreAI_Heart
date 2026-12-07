import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent } from 'storybook/test';
import { sanitizeDescriptionHtml } from '@/components/foundation/rich-text/description-field';
import { ContentBlock, mapContentBlockFields, type ContentBlockFields } from '..';
import { ContentBlockPlayground, type ContentBlockPlaygroundProps } from './ContentBlockPlayground';
import {
  customerService,
  hours,
  nationalCenter,
  sampleCTA,
  sampleImage,
} from './content-block.fixtures';

const renderFields = (fields: ContentBlockFields) => (
  <ContentBlock {...mapContentBlockFields(fields, sanitizeDescriptionHtml)} />
);

const meta = {
  title: 'Molecules/Content Block/Simple Block',
  component: ContentBlock,
  tags: ['!autodocs'],
  parameters: {
    controls: { disable: true },
    layout: 'padded',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/DYhenSpnamlWoqLmszNKE3/?node-id=20607-66712',
    },
  },
  decorators: [
    (Story) => (
      <main className="min-w-0 max-w-full">
        <Story />
      </main>
    ),
  ],
} satisfies Meta<typeof ContentBlock>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Docs: Story = {
  render: () => (
    <article className="grid max-w-3xl gap-aha-spacing-gap-lg text-body-md text-aha-text-default-primary">
      <h1 className="text-heading-md">Content Block — SimpleBlock</h1>
      <p>
        Independent footer information, such as an address, service contact, or opening hours. Each
        instance fills its parent’s width without owning footer columns or spacing between blocks.
      </p>
      <h2 className="text-heading-sm">Content model and API</h2>
      <table className="w-full text-left">
        <caption>Sitecore datasource field mapping</caption>
        <thead>
          <tr>
            <th scope="col">Field</th>
            <th scope="col">Type</th>
            <th scope="col">Presentation prop</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Heading</th>
            <td>Single-Line Text</td>
            <td>HeadingField: TextField</td>
          </tr>
          <tr>
            <th scope="row">Description</th>
            <td>Rich Text</td>
            <td>DescriptionField: RichTextField</td>
          </tr>
          <tr>
            <th scope="row">Image</th>
            <td>Media</td>
            <td>ImageField: ImageField</td>
          </tr>
          <tr>
            <th scope="row">CTA</th>
            <td>General Link</td>
            <td>CTAField: LinkField with metadata</td>
          </tr>
        </tbody>
      </table>
      <p>
        All props are optional for incomplete content. Empty published fields create no empty
        elements; an entirely empty block returns null. headingTag defaults to h3 and accepts h2–h6.
        id, className, and isEditing are optional. This documents the SimpleBlock variant.
      </p>
      <h2 className="text-heading-sm">Safe content boundary</h2>
      <p>
        Heading is plain text rendered through SDK Text. DescriptionField must be sanitized before
        it reaches the presentation component, matching the existing DescriptionText contract. Use
        mapContentBlockFields with the existing application sanitizer. It accepts flat or
        GraphQL-wrapped fields and preserves field metadata. The mapper requires a sanitizer;
        editing mode does not bypass it.
      </p>
      <p>
        Rich text supports paragraphs, line breaks, emphasis, lists, and links according to the
        existing sanitizer. Images use SDK Image, retain authored dimensions, scale down to their
        container, and load lazily. Supply meaningful alt text for informative images, an empty alt
        for decorative images, and width/height to reserve space. Invalid media protocols are
        omitted. CTA requires a safe destination and visible label; the existing Button supplies
        native link semantics, focus styling, and secure new-tab handling.
      </p>
      <h2 className="text-heading-sm">Accessibility and responsiveness</h2>
      <p>
        Choose headingTag to fit the page hierarchy. DOM order is heading, description, image, CTA.
        Rich-text links and the CTA remain keyboard accessible. Text wraps without truncation and
        the component has no fixed width or height. Use the existing 390px, 768px, and 1280px
        viewport presets; the parent owns layout at existing breakpoints.
      </p>
      <h2 className="text-heading-sm">Reference status</h2>
      <p>
        The National Center reference in Figma (20607:66712, AHA — Design System) assigns Heading/xs
        and Body/md in the secondary text colour. Heading and address form continuous lines with no
        additional gap. The existing semantic tokens provide the responsive text sizes. Its parent
        controls spacing between the independent contact blocks. Image and CTA remain optional
        compatibility fields; they are absent from this reference.
      </p>
      {renderFields(nationalCenter)}
    </article>
  ),
};

export const BackendRendering: Story = {
  render: () => (
    <article className="grid max-w-3xl gap-aha-spacing-gap-lg text-body-md text-aha-text-default-primary">
      <h1 className="text-heading-md">Frontend datasource handoff</h1>
      <p>
        This is a frontend simulation. No API, template, or Sitecore rendering registration is
        created. The UI accepts resolved field props independently of the footer.
      </p>
      <pre className="max-w-full overflow-auto whitespace-pre-wrap wrap-anywhere">
        <code>{`const props = mapContentBlockFields(
  { data: { datasource: {
    Heading: { jsonValue: { value: 'National Center' } },
    Description: { jsonValue: { value: '<p>Address</p>' } },
    Image: { jsonValue: mediaField }, // optional
    CTA: { jsonValue: generalLinkField }, // optional
  } } },
  sanitizeDescriptionHtml
);
<ContentBlock {...props} headingTag="h3" />`}</code>
      </pre>
      <h2 className="text-heading-sm">Contact information</h2>
      <div className="grid gap-aha-spacing-gap-lg md:grid-cols-3">
        <ContentBlock
          {...mapContentBlockFields(
            {
              data: {
                datasource: {
                  Heading: { jsonValue: nationalCenter.Heading },
                  Description: { jsonValue: nationalCenter.Description },
                },
              },
            },
            sanitizeDescriptionHtml
          )}
        />
        {renderFields(customerService)}
        {renderFields(hours)}
      </div>
      <p>
        These three independent instances omit Image and CTA. Gallery demonstrates all four fields
        and partial content.
      </p>
    </article>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'National Center' })).toBeVisible();
    await expect(canvas.getByRole('link', { name: '1-800-242-8721' })).toHaveAttribute(
      'href',
      'tel:18002428721'
    );
    await expect(canvas.getByText('Closed on Sundays', { exact: false })).toBeVisible();
  },
};

export const Gallery: Story = {
  parameters: { chromatic: { viewports: [390, 768, 1280] } },
  render: () => (
    <div className="grid min-w-0 gap-aha-spacing-gap-2xl md:grid-cols-2 lg:grid-cols-3">
      {renderFields(nationalCenter)}
      {renderFields({
        Heading: {
          value: 'A longer heading that wraps naturally within the available footer column width',
        },
        Description: { value: '<p>Long headings remain complete.</p>' },
      })}
      {renderFields(customerService)}
      {renderFields({
        Heading: { value: 'Helpful information' },
        Description: {
          value:
            '<p>Read <strong>important guidance</strong> and <em>helpful resources</em> for your community.</p><ul><li>Learn about heart health.</li><li>Find local support.</li></ul><p>Visit the <a href="/health">health information page</a> for more details.</p>',
        },
      })}
      {renderFields({ ...nationalCenter, Image: sampleImage })}
      {renderFields({ ...nationalCenter, CTA: sampleCTA })}
      {renderFields({ Heading: { value: 'Heading only' } })}
      <div className="grid content-start gap-aha-spacing-gap-lg">
        {renderFields(nationalCenter)}
        {renderFields(customerService)}
        {renderFields(hours)}
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('heading', { name: 'National Center' })).toHaveLength(4);
    await expect(canvas.getByRole('img', { name: 'Illustrated landscape' })).toBeVisible();
    const cta = canvas.getByRole('link', { name: 'Visit the American Heart Association' });
    await expect(cta).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(canvas.getByRole('heading', { name: 'Heading only' })).toBeVisible();
  },
};

export const Playground: StoryObj<ContentBlockPlaygroundProps> = {
  args: {
    heading: 'National Center',
    description: '<p>7272 Greenville Ave.<br />Dallas, TX 75231</p>',
    image: undefined,
    ctaLabel: 'Contact us',
    ctaURL: '/contact',
  },
  argTypes: {
    heading: { control: 'text' },
    description: {
      control: 'text',
      description: 'Rich text sanitized using the existing application helper.',
    },
    image: {
      control: 'object',
      description: 'SDK media field: value with src, alt, width, height.',
    },
    ctaLabel: { control: 'text' },
    ctaURL: { control: 'text' },
  },
  parameters: {
    controls: { disable: false },
    chromatic: { viewports: [390, 768, 1280] },
  },
  render: (args) => <ContentBlockPlayground {...args} />,
  play: async ({ canvas, args }) => {
    if (args.heading.trim())
      await expect(canvas.getByRole('heading', { name: args.heading })).toBeVisible();
    const link = canvas.queryByRole('link', { name: args.ctaLabel });
    if (link) {
      await expect(link).toHaveAttribute('href', args.ctaURL);
      await userEvent.tab();
      // No extra focusable wrapper or keyboard interaction is introduced by the content block.
      const firstLink = canvas.getAllByRole('link')[0];
      await expect(firstLink).toHaveFocus();
      await expect(getComputedStyle(firstLink).outlineStyle).not.toBe('none');
    }
  },
};

const checkReference: NonNullable<Story['play']> = async ({ canvasElement, canvas }) => {
  const root = canvasElement.querySelector<HTMLElement>('[data-content-block="default"]')!;
  const heading = canvas.getByRole('heading', { name: 'National Center' });
  const description = heading.nextElementSibling as HTMLElement;
  const mobile = window.innerWidth < 480;
  const tablet = window.innerWidth < 1024;
  await expect(getComputedStyle(heading).fontSize).toBe('16px');
  await expect(getComputedStyle(heading).lineHeight).toBe('22px');
  await expect(getComputedStyle(heading).fontWeight).toBe('700');
  await expect(getComputedStyle(description).fontSize).toBe(
    mobile ? '14px' : tablet ? '15px' : '16px'
  );
  await expect(getComputedStyle(description).fontWeight).toBe('500');
  await expect(getComputedStyle(root).rowGap).toBe('0px');
  await expect(description.getBoundingClientRect().top).toBeCloseTo(
    heading.getBoundingClientRect().bottom,
    0
  );
  await expect(getComputedStyle(heading).color).toBe(getComputedStyle(description).color);
  await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
};

export const FigmaReference: Story = {
  render: () => <div className="w-full max-w-[20.875rem]">{renderFields(nationalCenter)}</div>,
  globals: { viewport: { value: 'xl', isRotated: false } },
  play: checkReference,
};
export const Tablet: Story = {
  ...FigmaReference,
  globals: { viewport: { value: 'md', isRotated: false } },
};
export const Mobile: Story = {
  ...FigmaReference,
  globals: { viewport: { value: 'mobile', isRotated: false } },
};
