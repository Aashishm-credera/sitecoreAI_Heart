import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { BaseActionLink, OPEN_MODAL_EVENT } from '@/design-system/atoms/BaseActionLink';

const meta = {
  title: 'Atoms/Action Link',
  component: BaseActionLink,
  args: {
    link: { href: '/heart-health' },
    children: 'Heart health',
    className: 'text-label-md text-aha-text-default-secondary',
  },
  parameters: {
    docs: {
      description: {
        component:
          'A General Link that either navigates (an anchor) or, when the author configures it to, opens a modal (a button with `aria-haspopup`). The visible text is the accessible name in both cases.',
      },
    },
  },
} satisfies Meta<typeof BaseActionLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Link: Story = {};

export const NewTab: Story = {
  args: {
    link: { href: 'https://professional.heart.org', target: '_blank' },
    children: 'Professional Heart Daily',
  },
};

export const OpensModal: Story = {
  args: { link: { modalId: 'donation-checkout' }, children: 'Make a donation' },
  play: async ({ canvasElement }) => {
    const opened: unknown[] = [];
    const listener = (event: Event) => {
      if (event instanceof CustomEvent) opened.push(event.detail.modalId);
    };
    window.addEventListener(OPEN_MODAL_EVENT, listener);

    const button = within(canvasElement).getByRole('button', { name: 'Make a donation' });
    await expect(button).toHaveAttribute('aria-haspopup', 'dialog');
    await userEvent.click(button);
    await expect(opened).toEqual(['donation-checkout']);

    window.removeEventListener(OPEN_MODAL_EVENT, listener);
  },
};
