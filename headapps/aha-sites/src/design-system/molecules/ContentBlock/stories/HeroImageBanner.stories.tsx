import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn } from 'storybook/test';
import { HeroImageBanner } from '..';

const meta = {
  title: 'Molecules/Content Block/Hero Image Banner',
  component: HeroImageBanner,
  parameters: {
    layout: 'fullscreen',
    chromatic: { viewports: [390, 768, 1280, 1600] },
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/fcKOSBBGfGT8JzmNrqRTBn/?node-id=398-7684',
    },
    docs: {
      description: {
        component:
          'Hero Image Banner uses the V2 token export, a background image, directional scrim and a responsive text column. CTAs are native buttons, including navigation actions. The CMS adapter sanitizes rich text; content alignment classes update the layout without a rerender. Mobile is a tall banner with copy at the bottom. Buttons stack at full width on mobile and use their natural width in a wrapping row on tablet and desktop.',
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
    description: {
      value:
        '<p>Banner description. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>',
    },
    textAlignment: 'left',
    actions: [
      { id: 'hero-learn', label: { value: 'Learn more' }, variant: 'primary', onClick: fn() },
      { id: 'hero-join', label: { value: 'Get involved' }, variant: 'secondary', onClick: fn() },
    ],
  },
  argTypes: {
    textAlignment: { control: 'inline-radio', options: ['left', 'right'] },
    tint: { control: 'color' },
  },
} satisfies Meta<typeof HeroImageBanner>;
export default meta;
type Story = StoryObj<typeof meta>;

const checkLayout: NonNullable<Story['play']> = async ({ canvasElement, canvas, args }) => {
  const root = canvasElement.querySelector<HTMLElement>('[data-content-block="HeroImageBanner"]')!;
  const inset = root.querySelector<HTMLElement>('[data-hero-inset]')!;
  const content = root.querySelector<HTMLElement>('[data-hero-content]')!;
  const buttons = canvas.getAllByRole('button');
  const mobile = window.innerWidth < 480;
  const desktop = window.innerWidth >= 1024;
  const margin = window.innerWidth >= 1600 ? 96 : desktop ? 64 : mobile ? 20 : 32;
  await expect(getComputedStyle(inset).paddingLeft).toBe(`${margin}px`);
  await expect(getComputedStyle(inset).paddingTop).toBe(mobile ? '20px' : '128px');
  await expect(getComputedStyle(canvas.getByRole('heading')).fontSize).toBe(
    mobile ? '36px' : '48px'
  );
  await expect(getComputedStyle(canvas.getByRole('heading').nextElementSibling!).fontSize).toBe(
    mobile ? '14px' : '16px'
  );
  if (!mobile) {
    await expect(buttons[0].getBoundingClientRect().top).toBe(
      buttons[1].getBoundingClientRect().top
    );
    await expect(buttons[0].getBoundingClientRect().width).toBeLessThan(content.clientWidth);
  } else {
    await expect(buttons[1].getBoundingClientRect().top).toBeGreaterThanOrEqual(
      buttons[0].getBoundingClientRect().bottom
    );
    await expect(buttons[0].getBoundingClientRect().width).toBeCloseTo(content.clientWidth, 0);
  }
  if (mobile) {
    await expect(root.getBoundingClientRect().height).toBeGreaterThanOrEqual(693);
    await expect(
      root.getBoundingClientRect().bottom - content.getBoundingClientRect().bottom
    ).toBeCloseTo(20, 0);
  } else {
    await expect(content.clientWidth).toBeCloseTo((root.clientWidth - margin * 2 - 24) / 2, 0);
    if (args.textAlignment === 'right')
      await expect(content.getBoundingClientRect().left).toBeGreaterThan(
        root.getBoundingClientRect().left + root.clientWidth / 2
      );
  }
  await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth);
};

export const Left: Story = {
  globals: { viewport: { value: 'lg', isRotated: false } },
  play: async (context) => {
    await checkLayout(context);
    const button = context.canvas.getByRole('button', { name: 'Learn more' });
    await context.userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(getComputedStyle(button).outlineStyle).toBe('solid');
    await context.userEvent.keyboard('{Enter}');
    await context.userEvent.keyboard(' ');
    await expect(context.args.actions?.[0].onClick).toHaveBeenCalledTimes(2);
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

/** The scrim darkens towards the Adaptive Color sampled from the image instead of Figma's default. */
export const AdaptiveColor: Story = {
  // An example dark tint; the Adaptive Color app stores the hex it samples from the photo.
  args: { tint: '#3b2a20' },
  globals: { viewport: { value: 'lg', isRotated: false } },
  play: async (context) => {
    await checkLayout(context);
    const root = context.canvasElement.querySelector<HTMLElement>(
      '[data-content-block="HeroImageBanner"]'
    )!;
    await expect(root.style.getPropertyValue('--hero-tint')).toBe('#3b2a20');
    await expect(
      getComputedStyle(root.querySelector('[data-hero-overlay]')!).backgroundImage
    ).toContain('linear-gradient');
  },
};
