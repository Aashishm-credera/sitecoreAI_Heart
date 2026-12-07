import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { Default as DefaultContentBlock } from '..';

const meta = {
  title: 'Molecules/Content Block/Default',
  component: DefaultContentBlock,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    chromatic: { viewports: [390, 768, 1280, 1600] },
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/fcKOSBBGfGT8JzmNrqRTBn/?node-id=293-7156',
    },
    docs: {
      description: {
        component:
          'Default Media + Content, measured from Figma node 293:7156 and its tablet/mobile variants. The consuming CMS adapter supplies resolved fields, sanitized description HTML, button styles and action handlers. A 4:3 image appears above copy below 1024px; buttons stack below 480px. Uses the V2 semantic token export for responsive padding, spacing, typography, surfaces, image shape and CTA styling. CMS alignment and background classes update live in Page Builder.',
      },
    },
  },
  args: {
    image: {
      value: {
        src: '/story-assets/adaptive-color/friends-laughing.jpg',
        alt: 'Three friends laughing together outdoors',
        width: 1600,
        height: 955,
      },
    },
    heading: { value: 'Building healthier lives together' },
    description: {
      value: '<p>Discover information and resources to help you take care of your heart.</p>',
    },
    imagePosition: 'left',
    background: 'primary',
    actions: [
      {
        id: 'learn-more',
        label: { value: 'Learn more' },
        variant: 'primary',
        icon: 'interface/arrows/chevron-right',
        onClick: fn(),
      },
      {
        id: 'resources',
        label: { value: 'Explore resources' },
        variant: 'secondary',
        icon: 'interface/arrows/chevron-right',
        onClick: fn(),
      },
    ],
  },
  argTypes: {
    imagePosition: { control: 'inline-radio', options: ['left', 'right'] },
    background: { control: 'select', options: ['primary', 'secondary', 'tertiary'] },
    headingTag: { control: 'select', options: ['h2', 'h3', 'h4', 'h5', 'h6'] },
  },
} satisfies Meta<typeof DefaultContentBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, args, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Learn more' });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(getComputedStyle(button).outlineStyle).toBe('solid');
    await userEvent.keyboard('{Enter}');
    await expect(args.actions?.[0].onClick).toHaveBeenCalledTimes(1);
    await userEvent.keyboard(' ');
    await expect(args.actions?.[0].onClick).toHaveBeenCalledTimes(2);
    await expect(canvas.getByRole('heading', { level: 2 })).toBeVisible();
  },
};

export const ImageRight: Story = {
  args: { imagePosition: 'right', background: 'secondary' },
  globals: { viewport: { value: 'lg', isRotated: false } },
};

export const LongContent: Story = {
  globals: { viewport: { value: 'lg', isRotated: false } },
  args: {
    heading: {
      value: 'Small steps today can make a lasting difference to your heart health and wellbeing',
    },
    description: {
      value:
        '<p>Everyone deserves access to information that helps them live a healthier life. This longer description demonstrates natural text wrapping at every screen size.</p><p>Find practical ideas, support and resources for you and your family.</p>',
    },
    actions: [
      {
        id: 'long-action',
        label: { value: 'Explore all of our information and resources for healthier living' },
        variant: 'secondary',
        onClick: fn(),
      },
    ],
  },
  play: async ({ canvas, canvasElement }) => {
    const heading = canvas.getByRole('heading');
    const button = canvas.getByRole('button');
    await expect(heading.scrollWidth).toBeLessThanOrEqual(heading.clientWidth);
    await expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth);
    await expect(canvasElement.ownerDocument.documentElement.scrollWidth).toBeLessThanOrEqual(
      window.innerWidth
    );
  },
};

export const WithoutActions: Story = {
  args: { actions: [] },
  globals: { viewport: { value: 'lg', isRotated: false } },
};

const checkLayout: NonNullable<Story['play']> = async ({ canvas, canvasElement, args }) => {
  const root = canvasElement.querySelector<HTMLElement>('[data-media-content]')!;
  const image = canvasElement.querySelector('figure')!.getBoundingClientRect();
  const headingElement = canvas.getByRole('heading');
  const heading = headingElement.getBoundingClientRect();
  const buttons = canvas.getAllByRole('button');
  const small = window.innerWidth < 480;
  const desktop = window.innerWidth >= 1024;
  const padding = small ? 16 : desktop ? 64 : 32;
  await expect(getComputedStyle(root).paddingTop).toBe(`${padding}px`);
  await expect(getComputedStyle(root).borderTopLeftRadius).toBe('16px');
  await expect(image.width / image.height).toBeCloseTo(4 / 3, 2);
  await expect(getComputedStyle(headingElement).fontSize).toBe(small ? '28px' : '32px');
  const description = headingElement.nextElementSibling!;
  await expect(getComputedStyle(description).fontSize).toBe(small ? '18px' : '20px');
  await expect(getComputedStyle(headingElement).color).toBe('rgb(29, 27, 22)');
  await expect(getComputedStyle(description).color).toBe('rgb(29, 27, 22)');
  await expect(getComputedStyle(root.querySelector('figure > div')!).borderTopLeftRadius).toBe(
    '16px'
  );
  await expect(getComputedStyle(buttons[0]).fontSize).toBe('16px');
  await expect(getComputedStyle(buttons[0]).lineHeight).toBe('16px');
  await expect(getComputedStyle(buttons[0]).borderTopLeftRadius).toBe('12px');
  await expect(buttons[0].getBoundingClientRect().height).toBeGreaterThanOrEqual(44);
  if (small) {
    await expect(buttons[0].getBoundingClientRect().width).toBeCloseTo(
      root.clientWidth - padding * 2,
      0
    );
    await expect(buttons[1].getBoundingClientRect().top).toBeGreaterThanOrEqual(
      buttons[0].getBoundingClientRect().bottom
    );
  } else {
    await expect(buttons[0].getBoundingClientRect().top).toBe(
      buttons[1].getBoundingClientRect().top
    );
  }
  if (window.innerWidth < 1024) {
    await expect(heading.top).toBeGreaterThanOrEqual(image.bottom);
    await expect(heading.top - image.bottom).toBeCloseTo(small ? 16 : 24, 0);
  } else if (args.imagePosition === 'right') {
    await expect(image.left).toBeGreaterThan(heading.right);
    await expect(image.left - heading.right).toBeCloseTo(112, 0);
  } else {
    await expect(image.right).toBeLessThan(heading.left);
    await expect(heading.left - image.right).toBeCloseTo(112, 0);
  }
  if (desktop) await expect(image.width).toBe(480);
  await expect(canvasElement.ownerDocument.documentElement.scrollWidth).toBeLessThanOrEqual(
    window.innerWidth
  );
};

export const Mobile: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
  args: { imagePosition: 'right' },
  play: checkLayout,
};

export const Tablet: Story = {
  globals: { viewport: { value: 'md', isRotated: false } },
  play: checkLayout,
};

export const Desktop: Story = {
  globals: { viewport: { value: 'lg', isRotated: false } },
  args: { imagePosition: 'right' },
  play: checkLayout,
};

export const LargeDesktop: Story = {
  globals: { viewport: { value: 'xl', isRotated: false } },
  play: checkLayout,
};
