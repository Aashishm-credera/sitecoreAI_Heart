import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { DynamicCardListPlayground } from './DynamicCardListPlayground';
import { verifyResponsiveLayout } from './dynamic-card-list.interactions';
import { PublishedSitecore } from './fixtures';

const meta = {
  title: 'Organisms/Dynamic Card List',
  component: DynamicCardListPlayground,
  tags: ['!autodocs'],
  decorators: [
    (Story) => (
      <PublishedSitecore>
        <div className="mx-auto max-w-(--breakpoint-xl) px-(--ahav2-grid-margin) py-(--ahav2-scale-100)">
          <Story />
        </div>
      </PublishedSitecore>
    ),
  ],
  args: {
    layoutPreset: 'content-3',
    sample: 'figma',
    cardCount: 3,
    imagePosition: 'left',
    heading: '',
    showDescription: true,
  },
  argTypes: {
    layoutPreset: {
      name: 'Layout',
      control: {
        type: 'select',
        labels: {
          'content-3': 'Content · 3 columns',
          'content-4': 'Content · 4 columns',
          listing: 'Listing',
          'horizontal-1': 'Horizontal · 1 column',
          'horizontal-2': 'Horizontal · 2 columns',
        },
      },
      options: ['content-3', 'content-4', 'listing', 'horizontal-1', 'horizontal-2'],
    },
    sample: {
      name: 'Cards',
      control: {
        type: 'select',
        labels: {
          figma: 'Figma samples',
          all: 'Mixed types',
          resource: 'Resource',
          article: 'Article',
          'external-news': 'External news',
          'health-guide': 'Health guide',
          event: 'Event',
          video: 'Video',
          podcast: 'Podcast',
        },
      },
      options: [
        'figma',
        'all',
        'resource',
        'article',
        'external-news',
        'health-guide',
        'event',
        'video',
        'podcast',
      ],
    },
    cardCount: { name: 'Card count', control: { type: 'range', min: 1, max: 8, step: 1 } },
    imagePosition: {
      name: 'Image position',
      control: 'inline-radio',
      options: ['left', 'right'],
      description: 'Horizontal layouts only.',
    },
    heading: { name: 'Heading', control: 'text' },
    showDescription: { name: 'Show description', control: 'boolean' },
  },
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/fcKOSBBGfGT8JzmNrqRTBn/?node-id=1119-47739',
    },
  },
} satisfies Meta<typeof DynamicCardListPlayground>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Try the Figma layouts with the original sample photos. */
export const Playground: Story = {
  parameters: { controls: { disable: false } },
  play: verifyResponsiveLayout,
};

export const Small: Story = {
  name: 'Small · 390px',
  globals: { viewport: { value: 'mobile', isRotated: false } },
  play: verifyResponsiveLayout,
};
export const Medium: Story = {
  name: 'Medium · 768px',
  globals: { viewport: { value: 'md', isRotated: false } },
  play: verifyResponsiveLayout,
};
export const Large: Story = {
  name: 'Large · 1280px',
  globals: { viewport: { value: 'lg', isRotated: false } },
  play: verifyResponsiveLayout,
};
export const ExtraLarge: Story = {
  name: 'Extra Large · 1600px',
  globals: { viewport: { value: 'xl', isRotated: false } },
  play: verifyResponsiveLayout,
};

/** Resource, article, guide, event, video, and podcast. */
export const AllPresentations: Story = {
  args: { sample: 'all', cardCount: 6 },
};

const externalCard: Story['args'] = { sample: 'external-news', cardCount: 1 };
export const Hover: Story = {
  args: externalCard,
  play: async ({ canvasElement }) => {
    await userEvent.hover(within(canvasElement).getByRole('button'));
  },
};
export const Pressed: Story = {
  args: externalCard,
  play: async ({ canvasElement }) => {
    await userEvent.pointer({
      keys: '[MouseLeft>]',
      target: within(canvasElement).getByRole('button'),
    });
  },
};
export const KeyboardFocus: Story = {
  args: { sample: 'external-news', cardCount: 2 },
  play: async ({ canvasElement }) => {
    const buttons = within(canvasElement).getAllByRole('button');
    const originalOpen = window.open;
    const open = fn(() => null);
    window.open = open;
    try {
      await userEvent.tab();
      await expect(buttons[0]).toHaveFocus();
      await expect(buttons[0]).toHaveAccessibleName('Small steps for a healthier heart');
      await expect(buttons[0]).toHaveAccessibleDescription(
        /American Heart News.*practical advice.*December 2, 2026.*5 min read.*Opens external domain/
      );
      await userEvent.keyboard('{Enter}');
      await userEvent.keyboard(' ');
      await expect(open).toHaveBeenCalledTimes(2);
      await expect(open).toHaveBeenLastCalledWith(
        'https://example.org/heart-health#resources',
        '_blank',
        'noopener,noreferrer'
      );
      await userEvent.tab();
      await expect(buttons[1]).toHaveFocus();
      await userEvent.tab({ shift: true });
      await expect(buttons[0]).toHaveFocus();
      await expect(buttons[0].matches(':focus-visible')).toBe(true);
      await expect(getComputedStyle(buttons[0]).boxShadow).toContain('rgb(207, 34, 43)');
      await expect(canvasElement.querySelector('img')).toHaveAttribute('alt', '');
    } finally {
      window.open = originalOpen;
    }
  },
};
