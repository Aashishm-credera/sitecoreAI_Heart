import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect } from 'storybook/test';
import { ImageList } from '..';
import type { ImageListItem } from '..';
import { partnerImages, socialImages } from '../../GlobalFooter/stories/footer.fixtures';

const partnerItems = partnerImages;
const footerItems = socialImages;
const stateSocialItems: ImageListItem[] = socialImages.map(({ id, icon, link, ariaLabel }) => ({
  id,
  icon,
  caption: { value: ariaLabel?.replace('American Heart Association on ', '') ?? id },
  link,
}));

const stateSocialArgs = {
  variant: 'StateSocials',
  heading: { value: 'Connect with us' },
  description: { value: '<p>Follow our community updates.</p>' },
  items: stateSocialItems,
} as const;

const meta = {
  title: 'Organisms/Image List',
  component: ImageList,
  tags: ['!autodocs'],
  args: { items: partnerItems, variant: 'Default' },
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof ImageList>;

export default meta;
type Story = StoryObj<typeof meta>;

const referenceCanvas: Story['decorators'] = [
  (Story) => (
    <div className="px-(--ahav2-grid-margin) py-ahav2-stack-xl">
      <Story />
    </div>
  ),
];

export const Docs: Story = {
  parameters: { layout: 'fullscreen' },
  decorators: referenceCanvas,
  render: () => (
    <article className="grid gap-ahav2-stack-md text-ahav2-body-md">
      <header className="grid gap-ahav2-stack-xs">
        <h1 className="text-ahav2-header-lg">Image List</h1>
        <p>
          Use <code>Default</code> for linked images, <code>FooterIcons</code> for compact linked
          icons, and <code>StateSocials</code> for labeled social links.
        </p>
      </header>

      <section className="grid gap-ahav2-stack-xs">
        <h2 className="pl-ahav2-inline-sm text-ahav2-header-md">Default</h2>
        <ImageList heading={{ value: 'Our partners' }} items={partnerItems} />
        <pre
          tabIndex={0}
          aria-label="Default variant example"
          className="overflow-x-auto rounded-ahav2-md bg-ahav2-surface-canvas-subtle p-ahav2-container-standard"
        >
          <code>{`<ImageList
  variant="Default"
  heading={{ value: 'Our partners' }}
  items={[{ id: 'partner', image: { value: { src: '/logos/partner/sectigo/default.svg', alt: 'Partner logo' } }, link: { href: '/partners' } }]}
/>`}</code>
        </pre>
      </section>

      <section className="grid gap-ahav2-stack-xs">
        <h2 className="pl-ahav2-inline-sm text-ahav2-header-md">FooterIcons</h2>
        <ImageList variant="FooterIcons" items={footerItems} />
        <pre
          tabIndex={0}
          aria-label="FooterIcons variant example"
          className="overflow-x-auto rounded-ahav2-md bg-ahav2-surface-canvas-subtle p-ahav2-container-standard"
        >
          <code>{`<ImageList
  variant="FooterIcons"
  items={[{ id: 'facebook', icon: 'miscellaneous/social/facebook-gray', ariaLabel: 'Facebook', link: { href: '/facebook' } }]}
/>`}</code>
        </pre>
      </section>

      <section className="grid gap-ahav2-stack-xs">
        <h2 className="pl-ahav2-inline-sm text-ahav2-header-md">StateSocials</h2>
        <ImageList {...stateSocialArgs} />
        <pre
          tabIndex={0}
          aria-label="StateSocials variant example"
          className="overflow-x-auto rounded-ahav2-md bg-ahav2-surface-canvas-subtle p-ahav2-container-standard"
        >
          <code>{`<ImageList
  variant="StateSocials"
  heading={{ value: 'Connect with us' }}
  description={{ value: '<p>Follow our community updates.</p>' }}
  items={[{ id: 'facebook', icon: 'miscellaneous/social/facebook', caption: { value: 'Facebook' }, link: { href: '/facebook' } }]}
/>`}</code>
        </pre>
      </section>
    </article>
  ),
};

export const BackendRendering: Story = {
  parameters: { layout: 'fullscreen' },
  decorators: referenceCanvas,
  render: () => (
    <article className="mx-auto grid max-w-5xl gap-ahav2-stack-lg text-ahav2-body-md">
      <header className="grid gap-ahav2-stack-xs">
        <h1 className="text-ahav2-header-lg">Sitecore authoring and rendering</h1>
        <p>
          Add the Image List rendering to a page, select its rendering variant, and assign an Image
          List datasource. The rendering reads the fields below and maps them to the UI; no manual
          UI-prop conversion is required.
        </p>
      </header>
      <section className="grid gap-ahav2-stack-xs">
        <h2 className="text-ahav2-header-md">Rendering variants</h2>
        <table className="w-full border-collapse text-left">
          <caption className="sr-only">Image List variants and backend fields</caption>
          <thead>
            <tr>
              <th scope="col" className="border border-ahav2-border-subtle p-ahav2-inline-sm">
                Variant
              </th>
              <th scope="col" className="border border-ahav2-border-subtle p-ahav2-inline-sm">
                Configure on the datasource
              </th>
              <th scope="col" className="border border-ahav2-border-subtle p-ahav2-inline-sm">
                Output
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row" className="border border-ahav2-border-subtle p-ahav2-inline-sm">
                Default
              </th>
              <td className="border border-ahav2-border-subtle p-ahav2-inline-sm">
                Each child Image needs <code>ImageFile</code>; <code>Link</code> and parent{' '}
                <code>Heading</code>/<code>Description</code> are optional.
              </td>
              <td className="border border-ahav2-border-subtle p-ahav2-inline-sm">
                Partner or certification images.
              </td>
            </tr>
            <tr>
              <th scope="row" className="border border-ahav2-border-subtle p-ahav2-inline-sm">
                FooterIcons
              </th>
              <td className="border border-ahav2-border-subtle p-ahav2-inline-sm">
                Each child needs an <code>Icon</code> or <code>ImageFile</code>. Set{' '}
                <code>AriaLabel</code> for an accessible link name; configure <code>Link</code> as
                needed.
              </td>
              <td className="border border-ahav2-border-subtle p-ahav2-inline-sm">
                Compact linked social icons.
              </td>
            </tr>
            <tr>
              <th scope="row" className="border border-ahav2-border-subtle p-ahav2-inline-sm">
                StateSocials
              </th>
              <td className="border border-ahav2-border-subtle p-ahav2-inline-sm">
                Each published child needs <code>ImageCaption</code>, an <code>Icon</code> or{' '}
                <code>ImageFile</code>, and a valid <code>Link</code>.
              </td>
              <td className="border border-ahav2-border-subtle p-ahav2-inline-sm">
                Labeled social account buttons. Parent heading and rich-text description are
                optional.
              </td>
            </tr>
          </tbody>
        </table>
      </section>
      <section className="grid gap-ahav2-stack-xs">
        <h2 className="text-ahav2-header-md">Datasource shape</h2>
        <p>
          The datasource uses <code>Heading</code> and <code>Description</code> fields. Its child
          Image items use the field aliases below; include only fields needed by the selected
          variant.
        </p>
        <pre
          tabIndex={0}
          aria-label="Image List Sitecore datasource example"
          className="overflow-x-auto rounded-ahav2-md bg-ahav2-surface-canvas-subtle p-ahav2-container-standard"
        >
          <code>{`{
  "Heading": { "jsonValue": { "value": "Connect with us" } },
  "Description": { "jsonValue": { "value": "<p>Follow our updates.</p>" } },
  "children": {
    "results": [{
      "id": "facebook",
      "ImageFile": { "jsonValue": { "value": { "src": "/icons/facebook.svg", "alt": "Facebook" } } },
      "ImageCaption": { "jsonValue": { "value": "Facebook" } },
      "Link": { "jsonValue": { "value": { "href": "https://www.facebook.com", "target": "_blank" } } },
      "Icon": { "jsonValue": { "name": "facebook-gray", "url": "/Icons/miscellaneous/social/facebook-gray", "fields": {} } },
      "AriaLabel": { "jsonValue": { "value": "American Heart Association on Facebook" } }
    }]
  }
}`}</code>
        </pre>
      </section>
      <p>
        Select <code>Default</code>, <code>FooterIcons</code>, or <code>StateSocials</code> as the
        rendering variant in Sitecore. The matching rendering export receives the datasource and
        resolves its fields, safe link destination, and registered icon before rendering. In Page
        Builder, empty fields remain available for inline authoring; incomplete social accounts are
        omitted from published output.
      </p>
    </article>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(
      canvas.getByRole('heading', { name: 'Sitecore authoring and rendering' })
    ).toBeVisible();
    await expect(canvas.getByRole('table')).toBeVisible();
    await expect(canvas.getByText(/"children"/)).toBeVisible();
    await expect(canvasElement.querySelector('[data-image-list]')).toBeNull();
  },
};

// #247162: all four marks shrink proportionally only at S; social icons keep their own sizing.
const partnerSizingStory = (viewport: 'mobile' | 'md' | 'lg' | 'xl', isEditing = false): Story => ({
  tags: ['!dev'],
  globals: { viewport: { value: viewport, isRotated: false } },
  render: () => {
    const isDesktop = viewport === 'lg' || viewport === 'xl';
    return (
      <div
        className={`grid gap-aha-spacing-gap-2xl ${
          isDesktop ? 'lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start' : ''
        }`}
      >
        <section
          className={`grid min-w-0 gap-ahav2-stack-md rounded-ahav2-md p-2 border border-ahav2-border-subtle bg-ahav2-surface-canvas-subtle ${
            isDesktop ? 'lg:order-2' : ''
          }`}
        >
          <h2 className="text-ahav2-header-md">Default</h2>
          <ImageList items={partnerImages} isEditing={isEditing} />
        </section>
        <section
          className={`grid min-w-0 gap-ahav2-stack-md rounded-ahav2-md p-2 border border-ahav2-border-subtle bg-ahav2-surface-canvas-subtle ${
            isDesktop ? 'lg:order-1' : ''
          }`}
        >
          <h2 className="text-ahav2-header-md">FooterIcons</h2>
          <ImageList variant="FooterIcons" items={socialImages} isEditing={isEditing} />
        </section>
        <section
          className={`grid min-w-0 gap-ahav2-stack-md rounded-ahav2-md p-2 border border-ahav2-border-subtle bg-ahav2-surface-canvas-subtle ${
            isDesktop ? 'lg:order-3 lg:col-span-2' : ''
          }`}
        >
          <h2 className="text-ahav2-header-md">StateSocials</h2>
          <ImageList {...stateSocialArgs} isEditing={isEditing} />
        </section>
      </div>
    );
  },
  play: async ({ canvas, canvasElement }) => {
    for (const variant of ['Default', 'FooterIcons', 'StateSocials']) {
      await expect(canvas.getByRole('heading', { name: variant })).toBeVisible();
    }

    const marks = canvas
      .getAllByRole('img')
      .filter((img) => img.closest('[data-image-list="Default"]'));
    await expect(marks).toHaveLength(4);
    const expectedHeight = window.innerWidth < 480 ? 36 : 64;
    let centerY: number | undefined;

    for (const mark of marks) {
      const img = mark as HTMLImageElement;
      await img.decode();
      const rect = img.getBoundingClientRect();
      await expect(rect.height).toBeCloseTo(expectedHeight, 1);
      await expect(rect.width / rect.height).toBeCloseTo(img.naturalWidth / img.naturalHeight, 1);
      if (centerY === undefined) centerY = rect.top + rect.height / 2;
      await expect(rect.top + rect.height / 2).toBeCloseTo(centerY, 1);
      await expect(img.closest('a')).toHaveAccessibleName(img.alt);
    }

    // Social marks are decorative icons; the link carries the accessible name.
    const social = canvas.getByRole('link', { name: /Facebook/ }).querySelector('[data-aha-icon]');
    const socialSize = window.innerWidth >= 1024 ? 20 : window.innerWidth >= 480 ? 18 : 16;
    await expect(social?.getBoundingClientRect().height).toBe(socialSize);
    for (const item of socialImages) {
      await expect(canvas.getByRole('link', { name: item.ariaLabel ?? '' })).toBeVisible();
    }
    for (const item of stateSocialItems) {
      await expect(
        canvas.getByRole('button', { name: String(item.caption?.value ?? '') })
      ).toBeVisible();
    }
    if (viewport === 'mobile') {
      const socialList = canvasElement.querySelector('[data-state-socials-group] ul');
      if (!socialList) throw new Error('StateSocials list was not rendered');
      const columnCount = window
        .getComputedStyle(socialList)
        .gridTemplateColumns.trim()
        .split(/\s+/).length;
      await expect(columnCount).toBe(2);

      const instagramLabel = Array.from(
        canvasElement.querySelectorAll('[data-image-list="StateSocials"] button span')
      ).find((element) => element.textContent?.trim() === 'Instagram');
      if (!instagramLabel) throw new Error('Instagram label was not rendered');

      const range = document.createRange();
      range.selectNodeContents(instagramLabel);
      await expect(range.getClientRects().length).toBe(1);
    }
  },
});

export const Small = partnerSizingStory('mobile');
export const Medium = partnerSizingStory('md');
export const Large = partnerSizingStory('lg');
export const ExtraLarge = partnerSizingStory('xl');

// export const Gallery: Story = {
//   parameters: { layout: 'fullscreen' },
//   decorators: referenceCanvas,
//   render: () => (
//     <div className="grid gap-ahav2-stack-xl">
//       <ImageList heading={{ value: 'Our partners' }} items={partnerItems} />
//       <ImageList variant="FooterIcons" items={footerItems} />
//       <ImageList {...stateSocialArgs} />
//     </div>
//   ),
//   play: async ({ canvas }) => {
//     for (const item of partnerImages) {
//       await expect(
//         canvas.getByRole('img', { name: String(item.image?.value?.alt ?? '') })
//       ).toBeVisible();
//     }
//     for (const item of socialImages) {
//       await expect(canvas.getByRole('link', { name: item.ariaLabel ?? '' })).toBeVisible();
//     }
//     for (const item of stateSocialItems) {
//       await expect(
//         canvas.getByRole('button', { name: String(item.caption?.value ?? '') })
//       ).toBeVisible();
//     }
//   },
// };

export const Playground: Story = {
  args: stateSocialArgs,
  parameters: { layout: 'fullscreen', controls: { disable: false } },
  decorators: referenceCanvas,
  argTypes: {
    variant: { control: 'select', options: ['Default', 'FooterIcons', 'StateSocials'] },
    heading: { control: 'object' },
    description: { control: 'object' },
    isEditing: { control: 'boolean' },
    items: { control: false, description: 'Sample items are selected for each variant.' },
    id: { control: 'text' },
    className: { control: 'text' },
  },
  render: (args) => {
    const items =
      args.variant === 'StateSocials'
        ? stateSocialItems
        : args.variant === 'FooterIcons'
          ? footerItems
          : partnerItems;
    return (
      <ImageList
        {...args}
        heading={args.variant === 'StateSocials' ? args.heading : undefined}
        description={args.variant === 'StateSocials' ? args.description : undefined}
        items={items}
      />
    );
  },
  play: async ({ args, canvas }) => {
    if (args.variant === 'StateSocials') {
      await expect(canvas.getByRole('button', { name: 'Facebook' })).toBeVisible();
    } else if (args.variant === 'FooterIcons') {
      await expect(
        canvas.getByRole('link', { name: 'American Heart Association on Facebook' })
      ).toBeVisible();
    } else {
      await expect(canvas.getByRole('img', { name: 'National Health Council' })).toBeVisible();
    }
  },
};
