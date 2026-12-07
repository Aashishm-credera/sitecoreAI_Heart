import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { LanguageSwitcher } from '..';

const meta = {
  title: 'Atoms/Language Switcher',
  component: LanguageSwitcher,
  args: {
    label: 'Select language',
    languages: [
      { id: 'en', label: 'English', href: '#english', lang: 'en', isCurrent: true },
      { id: 'es', label: 'Español', href: '#spanish', lang: 'es' },
    ],
  },
  decorators: [
    (Story) => (
      <div className="bg-aha-surface-brand-brand-1 p-(--aha-spacing-inset-lg)">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof LanguageSwitcher>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const LeftAligned: Story = {
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'English' });
    await userEvent.click(trigger);
    const popup = await within(canvasElement.ownerDocument.body).findByRole('dialog', {
      name: 'Select language',
    });
    await waitFor(() => {
      const box = popup.getBoundingClientRect();
      const triggerBox = trigger.getBoundingClientRect();
      expect(Math.abs(box.left - triggerBox.left)).toBeLessThanOrEqual(2);
      expect(box.top).toBeGreaterThanOrEqual(triggerBox.bottom);
      expect(Math.abs(box.top - triggerBox.bottom - 20)).toBeLessThanOrEqual(1);
      expect(popup).toHaveAttribute('data-side', 'bottom');
    });
    await userEvent.keyboard('{Escape}');
    // Axe runs after play: let the panel finish closing, focus guards and all, first.
    await waitFor(() =>
      expect(
        within(canvasElement.ownerDocument.body).queryByRole('dialog', { name: 'Select language' })
      ).toBeNull()
    );
  },
};

export const RightEdge: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
  render: (args) => (
    <div className="flex justify-end">
      <LanguageSwitcher {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('button', { name: 'English' });
    await userEvent.click(trigger);
    const popup = await within(canvasElement.ownerDocument.body).findByRole('dialog', {
      name: 'Select language',
    });
    const label = trigger.querySelector('[data-language-label]')!;
    await waitFor(() => {
      const box = popup.getBoundingClientRect();
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(canvasElement.ownerDocument.defaultView!.innerWidth);
      expect(box.left).toBeLessThan(label.getBoundingClientRect().left);
    });
    await userEvent.keyboard('{Escape}');
    // Axe runs after play: let the panel finish closing, focus guards and all, first.
    await waitFor(() =>
      expect(
        within(canvasElement.ownerDocument.body).queryByRole('dialog', { name: 'Select language' })
      ).toBeNull()
    );
  },
};

export const KeyboardAndSelection: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: 'English' });
    const globe = trigger.querySelector('[data-aha-icon="interface/maps-travel/globe-02"]');
    await expect(globe).toHaveAttribute('aria-hidden', 'true');
    await expect(trigger.firstElementChild).toBe(globe);
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(await body.findByRole('link', { name: 'English' })).toHaveAttribute(
      'aria-current',
      'true'
    );
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.keyboard(' ');
    const spanish = await body.findByRole('link', { name: 'Español' });
    spanish.addEventListener('click', (event) => event.preventDefault(), { once: true });
    spanish.focus();
    await userEvent.keyboard(' ');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => expect(body.queryByRole('dialog', { hidden: true })).toBeNull());
  },
};

export const UnavailableLanguage: Story = {
  args: {
    languages: [
      { id: 'en', label: 'English', href: '#english', lang: 'en', isCurrent: true },
      { id: 'es', label: 'Español', href: '#spanish', lang: 'es', isDisabled: true },
    ],
  },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const trigger = within(canvasElement).getByRole('button', { name: 'English' });
    await userEvent.click(trigger);
    const spanish = await body.findByRole('link', { name: 'Español' });
    await expect(spanish).toHaveAttribute('aria-disabled', 'true');
    await expect(getComputedStyle(spanish).pointerEvents).toBe('none');
    // Focusable so screen readers can announce it, but Enter and Space do nothing.
    spanish.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(canvasElement.ownerDocument.location.hash).not.toBe('#spanish');
    await userEvent.keyboard('{Escape}');
    // Axe runs after play: let the panel finish closing, focus guards and all, first.
    await waitFor(() =>
      expect(
        within(canvasElement.ownerDocument.body).queryByRole('dialog', { name: 'Select language' })
      ).toBeNull()
    );
  },
};
