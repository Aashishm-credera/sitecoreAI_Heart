import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { Image, Text } from '@sitecore-content-sdk/nextjs';
import { expect, userEvent } from 'storybook/test';
import { getFieldValue } from '@/lib/component-props';
import { FooterImage } from '..';
import { partnerImages } from '@/design-system/organisms/GlobalFooter/stories/footer.fixtures';

const meta = {
  title: 'Molecules/Footer Image',
  component: FooterImage,
  tags: ['!autodocs'],
  args: {
    image: <Image field={partnerImages[0].image} />,
    link: { href: 'https://www.heart.org', target: '_BLANK' },
    linkLabel: 'National Health Council',
  },
  parameters: { controls: { disable: true } },
  decorators: [
    (Story) => (
      <div className="max-w-xs">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FooterImage>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Docs: Story = {
  render: () => (
    <article className="grid gap-aha-spacing-gap-md text-body-md">
      <h1 className="text-heading-md">Linked Image</h1>
      <p>
        Composition of the existing BaseImage, with optional link: ActionTarget and linkLabel:
        authored string. The image, caption, tooltipText, aspectRatio, align, fullWidth, id and
        className props retain their behavior.
      </p>
      <p>
        Use the existing SDK Image/NextImage slot with the Image File media field and a Text slot
        with Image Caption. Resolve the optional General Link with the current rendering helpers. A
        link needs a nonempty authored accessibility label. Unsafe or absent destinations leave the
        image unlinked. Media protocol validation belongs to the rendering boundary; ImageList
        validates it before passing a field.
      </p>
      <p>
        Native anchor/button controls support keyboard focus; modal actions expose
        aria-haspopup=dialog and dispatch the existing event. New tabs receive noopener/noreferrer.
        Caption and tooltip remain outside the link, preventing nested controls. Uncropped images
        retain their ratio, with existing md/lg responsive layout classes.
      </p>
      <pre>
        {
          '<FooterImage image={<Image field={media} />} caption={<Text field={caption} />} link={action} linkLabel={label} />'
        }
      </pre>
    </article>
  ),
};
export const BackendRendering: Story = {
  render: (args) => (
    <FooterImage
      {...args}
      image={<Image field={getFieldValue({ jsonValue: partnerImages[0].image })} />}
      caption={<Text field={{ value: 'National Health Council' }} />}
    />
  ),
};
export const Gallery: Story = {
  render: (args) => (
    <div className="grid gap-aha-spacing-gap-xl">
      <FooterImage {...args} />
      <FooterImage {...args} link={undefined} caption="Unlinked mark" />
      <FooterImage
        {...args}
        link={{ modalId: 'partner-information' }}
        caption="Configured modal action"
      />
    </div>
  ),
};
export const Playground: Story = {
  parameters: { controls: { disable: false } },
  argTypes: {
    image: { control: false },
    link: { control: 'object' },
    linkLabel: { control: 'text' },
    caption: { control: 'text' },
    tooltipText: { control: 'text' },
  },
  play: async ({ canvas }) => {
    const link = canvas.getByRole('link', { name: 'National Health Council' });
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await userEvent.tab();
    await expect(link).toHaveFocus();
  },
};
