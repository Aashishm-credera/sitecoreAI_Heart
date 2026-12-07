import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn } from 'storybook/test';
import { ImageBanner } from '..';

const meta = {
  title: 'Molecules/Content Block/Image Banner',
  component: ImageBanner,
  parameters: {
    layout: 'fullscreen',
    chromatic: { viewports: [390, 768, 1280, 1600] },
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/fcKOSBBGfGT8JzmNrqRTBn/?node-id=458-6353',
    },
    docs: {
      description: {
        component:
          'Compact Content Block banner using V2 tokens. Tablet and desktop use two equal columns; mobile places content at the bottom of a 415px minimum-height image. Copy and the single native CTA wrap and grow the banner. CMS styles control left/right content alignment, the left CTA field controls the button, and Adaptive Color controls the scrim. Rich text must be sanitized by the adapter. The photograph is sample CMS content; gradient geometry follows the unbound Figma effect.',
      },
    },
  },
  args: {
    image: {
      value: {
        src: '/story-assets/adaptive-color/friends-laughing.jpg',
        alt: 'Friends spending time together',
        width: 1600,
        height: 1000,
      },
    },
    heading: { value: 'Content block title' },
    description: { value: '<p>Banner description.</p>' },
    action: { id: 'banner-cta', label: { value: 'Button Text' }, onClick: fn() },
  },
  argTypes: {
    textAlignment: { control: 'inline-radio', options: ['left', 'right'] },
    tint: { control: 'color' },
  },
} satisfies Meta<typeof ImageBanner>;
export default meta;
type Story = StoryObj<typeof meta>;

const checkLayout: NonNullable<Story['play']> = async ({ canvasElement, canvas, args }) => {
  const root = canvasElement.querySelector<HTMLElement>('[data-content-block="ImageBanner"]')!;
  const inset = root.querySelector<HTMLElement>('[data-image-banner-inset]')!;
  const content = root.querySelector<HTMLElement>('[data-image-banner-content]')!;
  const mobile = window.innerWidth < 480;
  const button = canvas.getByRole('button');
  await expect(canvas.getAllByRole('button')).toHaveLength(1);
  await expect(button.tagName).toBe('BUTTON');
  await expect(getComputedStyle(inset).paddingLeft).toBe(mobile ? '24px' : '28px');
  await expect(getComputedStyle(root).borderTopLeftRadius).toBe('16px');
  await expect(getComputedStyle(canvas.getByRole('heading')).fontSize).toBe(
    mobile ? '20px' : '24px'
  );
  await expect(getComputedStyle(canvas.getByRole('heading').nextElementSibling!).fontSize).toBe(
    mobile ? '14px' : '16px'
  );
  await expect(getComputedStyle(content).rowGap).toBe('20px');
  if (mobile) {
    await expect(root.clientHeight).toBeGreaterThanOrEqual(415);
    await expect(
      root.getBoundingClientRect().bottom - content.getBoundingClientRect().bottom
    ).toBeCloseTo(24, 0);
  } else {
    await expect(inset.clientWidth).toBeCloseTo(root.clientWidth / 2, 0);
    const right =
      args.textAlignment === 'right' || root.classList.contains('content-alignment-right');
    await expect(
      inset.getBoundingClientRect().left - root.getBoundingClientRect().left
    ).toBeCloseTo(right ? root.clientWidth / 2 : 0, 0);
  }
  await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
  await expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth);
};

export const Left: Story = {
  globals: { viewport: { value: 'lg', isRotated: false } },
  play: async (context) => {
    await checkLayout(context);
    const button = context.canvas.getByRole('button');
    await context.userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(getComputedStyle(button).outlineStyle).toBe('solid');
    await context.userEvent.keyboard('{Enter}');
    await context.userEvent.keyboard(' ');
    await expect(context.args.action?.onClick).toHaveBeenCalledTimes(2);
  },
};
export const Right: Story = {
  args: { textAlignment: 'right' },
  globals: { viewport: { value: 'lg', isRotated: false } },
  play: checkLayout,
};
export const Tablet: Story = {
  globals: { viewport: { value: 'md', isRotated: false } },
  play: checkLayout,
};
export const TabletRight: Story = {
  args: { textAlignment: 'right' },
  globals: { viewport: { value: 'md', isRotated: false } },
  play: checkLayout,
};
export const Mobile: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
  play: checkLayout,
};
export const ExtraLarge: Story = {
  globals: { viewport: { value: 'xl', isRotated: false } },
  play: checkLayout,
};
export const PrimaryButton: Story = {
  args: { action: { id: 'primary', label: { value: 'Learn more' }, variant: 'primary' } },
  play: checkLayout,
};
export const AdaptiveColor: Story = {
  args: { tint: '#3b2a20' },
  play: async (context) => {
    await checkLayout(context);
    const root = context.canvasElement.querySelector<HTMLElement>(
      '[data-content-block="ImageBanner"]'
    )!;
    await expect(root.style.getPropertyValue('--image-banner-tint')).toBe('#3b2a20');
  },
};
