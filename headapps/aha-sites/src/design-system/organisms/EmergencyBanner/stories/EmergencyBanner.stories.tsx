import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import Link from 'next/link';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { ButtonAction } from '@/design-system/atoms/BaseButton';
import {
  EmergencyBanner,
  type EmergencyBannerProps,
} from '@/design-system/organisms/EmergencyBanner';
import { EMERGENCY_BANNER_SESSION_KEY } from '../emergency-banner-session';
import {
  EmergencyBannerDocs,
  EmergencyBannerBackendRendering,
} from './EmergencyBannerDocumentation';

const message = 'Wildfire emergency: Get safety information and lorem ipsum';
const openDialog = fn();

const meta = {
  title: 'Organisms/Emergency Banner',
  component: EmergencyBanner,
  tags: ['!autodocs'],
  parameters: {
    layout: 'fullscreen',
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/DYhenSpnamlWoqLmszNKE3/?node-id=21410-77819',
    },
    chromatic: { viewports: [390, 768, 1280, 1600] },
  },
  args: {
    enabled: true,
    icon: 'interface/alerts-feedback/alert-triangle',
    message,
    action: { kind: 'link', href: 'https://www.heart.org/safety' },
    dismissible: true,
    dismissText: 'Dismiss',
    dismissAccessibleLabel: 'Dismiss emergency notice',
  },
  argTypes: {
    enabled: { control: 'boolean', description: 'heart.org site-level enablement.' },
    message: { control: 'text' },
    action: {
      control: 'object',
      description: 'Link destination or client-side dialog callback (see Backend Rendering).',
    },
    icon: {
      control: 'select',
      options: [
        null,
        'interface/alerts-feedback/alert-triangle',
        'interface/alerts-feedback/alert-circle',
      ],
    },
    dismissible: { control: 'boolean' },
    dismissText: { control: 'text' },
    dismissAccessibleLabel: { control: 'text' },
    regionLabel: {
      control: 'text',
      description: 'Localized landmark name; distinguish multiple preview instances.',
    },
    className: { control: false },
  },
  beforeEach: () => {
    sessionStorage.removeItem(EMERGENCY_BANNER_SESSION_KEY);
    openDialog.mockClear();
  },
} satisfies Meta<typeof EmergencyBanner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Docs: Story = {
  parameters: { controls: { disable: true } },
  render: () => <EmergencyBannerDocs />,
};

export const BackendRendering: Story = {
  parameters: { controls: { disable: true } },
  render: () => <EmergencyBannerBackendRendering />,
};

export const Gallery: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => (
    <div className="grid gap-aha-spacing-gap-xl">
      <section aria-label="Default warning" data-testid="default-warning">
        <EmergencyBanner {...args} />
      </section>
      <section aria-label="Without dismissal">
        <EmergencyBanner
          {...args}
          dismissible={false}
          regionLabel="Emergency notice without dismissal"
        />
      </section>
      <section aria-label="Unconfigured required icon">
        <p className="p-aha-spacing-inset-md">Missing required icon: banner is omitted.</p>
        <EmergencyBanner {...args} icon={null} />
      </section>
      <section aria-label="Alternate icon">
        <EmergencyBanner
          {...args}
          icon="interface/alerts-feedback/alert-circle"
          regionLabel="Emergency notice with alternate icon"
        />
      </section>
      <section aria-label="Long content">
        <EmergencyBanner
          {...args}
          message={'WildfireSafetyGuidance'.repeat(30)}
          regionLabel="Emergency notice with long content"
        />
      </section>
      <section aria-label="Dialog action">
        <EmergencyBanner
          {...args}
          regionLabel="Emergency notice with dialog"
          action={{ kind: 'dialog', ariaHasPopup: 'dialog', onOpenDialog: openDialog }}
        />
      </section>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const defaultBanner = within(canvas.getByRole('region', { name: 'Default warning' }));
    const link = defaultBanner.getByRole('link', { name: message });
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(canvas.queryByRole('alert')).not.toBeInTheDocument();
    await expect(
      within(canvas.getByRole('region', { name: 'Without dismissal' })).queryByRole('button')
    ).not.toBeInTheDocument();
    const longContent = canvas.getByRole('region', { name: 'Long content' });
    await expect(longContent.scrollWidth).toBeLessThanOrEqual(longContent.clientWidth);
    const trigger = within(canvas.getByRole('region', { name: 'Dialog action' })).getByRole(
      'button',
      { name: message }
    );
    await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    await userEvent.click(trigger);
    await expect(openDialog).toHaveBeenCalledTimes(3);
    const clicked = fn((event: Event) => event.preventDefault());
    link.addEventListener('click', clicked);
    try {
      link.focus();
      await expect(link).toHaveFocus();
      // Figma Emergency Link / Primary Focused uses the shared red focus token.
      await expect(getComputedStyle(link).outlineColor).toBe('rgb(207, 34, 43)');
      await expect(getComputedStyle(link).outlineWidth).toBe('2px');
      await expect(getComputedStyle(link).outlineOffset).toBe('4px');
      await expect(getComputedStyle(link).boxShadow).not.toContain('rgb(0, 255, 0)');
      await userEvent.keyboard('{Enter}');
      await userEvent.keyboard(' ');
      link.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', repeat: true, bubbles: true }));
      await expect(clicked).toHaveBeenCalledTimes(2);
      await userEvent.tab();
      const dismissButton = defaultBanner.getByRole('button');
      await expect(dismissButton).toHaveFocus();
      await expect(getComputedStyle(dismissButton).outlineColor).toBe('rgb(207, 34, 43)');
      await expect(getComputedStyle(dismissButton).outlineOffset).toBe('4px');
    } finally {
      link.removeEventListener('click', clicked);
    }
  },
};

function EmergencyBannerPlayground(args: EmergencyBannerProps) {
  const [demoMessage, setDemoMessage] = useState<string>();
  return (
    <>
      <EmergencyBanner {...args} message={demoMessage ?? args.message} />
      <div className="flex flex-wrap gap-aha-spacing-gap-md p-aha-spacing-inset-lg">
        <ButtonAction variant="link" onClick={() => setDemoMessage('Updated emergency guidance')}>
          Update message
        </ButtonAction>
        <ButtonAction
          variant="link"
          onClick={() => {
            setDemoMessage(undefined);
            sessionStorage.removeItem(EMERGENCY_BANNER_SESSION_KEY);
            window.dispatchEvent(new Event('storage'));
          }}
        >
          Reset demo dismissal
        </ButtonAction>
      </div>
    </>
  );
}

export const Playground: Story = {
  render: (args) => <EmergencyBannerPlayground {...args} />,
  play: async ({ canvasElement, mount, args }) => {
    await mount();
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Update message' }));
    await expect(
      await canvas.findByRole('link', { name: 'Updated emergency guidance' })
    ).toBeVisible();
    canvas.getByRole('button', { name: 'Dismiss emergency notice' }).focus();
    await userEvent.keyboard(' ');
    await waitFor(() =>
      expect(canvas.queryByRole('region', { name: 'Emergency notice' })).not.toBeInTheDocument()
    );
    await expect(sessionStorage.getItem(EMERGENCY_BANNER_SESSION_KEY)).toBe('true');
    await mount(<EmergencyBanner {...args} />);
    await expect(within(canvasElement).queryByRole('region')).not.toBeInTheDocument();
    sessionStorage.removeItem(EMERGENCY_BANNER_SESSION_KEY);
    await mount(<EmergencyBannerPlayground {...args} />);
    await expect(within(canvasElement).getByRole('link')).toBeVisible();
  },
};
