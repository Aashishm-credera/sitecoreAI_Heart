import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { BaseSkipLink } from '@/design-system/atoms/BaseSkipLink';

const meta = {
  title: 'Atoms/Skip Link',
  component: BaseSkipLink,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The first focusable element on every page. Hidden until it receives keyboard focus; activating it moves focus to `#main-content`. Press Tab in the canvas to see it.',
      },
    },
  },
  render: (args) => (
    <>
      <BaseSkipLink {...args} />
      <a href="#header-link" className="m-4 inline-block">
        A header link the skip link jumps over
      </a>
      <main id="main-content" tabIndex={-1} className="p-4">
        <p className="m-0">Main content</p>
      </main>
    </>
  ),
} satisfies Meta<typeof BaseSkipLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const skipLink = canvas.getByRole('link', { name: 'Skip to main content' });
    await expect(skipLink.getBoundingClientRect().bottom).toBeLessThanOrEqual(0);

    await userEvent.tab();
    await expect(skipLink).toHaveFocus();
    // Shown in the viewport, centred, once it has focus.
    await waitFor(() => expect(skipLink.getBoundingClientRect().top).toBeGreaterThan(0));
    const { left, right } = skipLink.getBoundingClientRect();
    const viewportWidth = document.documentElement.clientWidth;
    await expect(Math.abs(left - (viewportWidth - right))).toBeLessThan(2);
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('main')).toHaveFocus();
  },
};
