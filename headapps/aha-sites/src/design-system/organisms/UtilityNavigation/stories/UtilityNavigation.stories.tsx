import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { EmergencyBanner } from '@/design-system/organisms/EmergencyBanner';
import { EMERGENCY_BANNER_SESSION_KEY } from '@/design-system/organisms/EmergencyBanner/emergency-banner-session';
import { UtilityNavigation } from '..';

const desktop = { viewport: { value: 'lg', isRotated: false } };

const meta = {
  title: 'Organisms/Utility Navigation',
  component: UtilityNavigation,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Place in the page header after EmergencyBanner and before GlobalNavigation. L/XL show all controls; M/S show only the emergency action. Supply authored label and link text, dictionary languageLabel, and the same siteLinks/languages to GlobalNavigationUtility for the compact drawer. URL actions stay in the same tab; modal actions dispatch the existing aha:open-modal event for the page modal host (#241000). The overlay uses z-45, below GlobalNavigation and UtilityNavigation (z-50); avoid a stacking context on their shared header. The component is positioned absolutely below any preceding emergency banner and scrolls away. Without a banner it displays at the top. Page Builder keeps it in document flow for editing.',
      },
    },
  },
  args: {
    label: 'Utility navigation',
    languageLabel: 'Select language',
    siteLinks: {
      label: 'American Heart Sites',
      disclaimer: 'Explore the American Heart Association family of sites.',
      items: [
        {
          id: 'professional',
          title: 'Professional Heart Daily',
          description: 'Science, guidelines, and professional resources.',
          link: { href: 'https://professional.heart.org' },
        },
        { id: 'cpr', title: 'CPR & First Aid', link: { href: 'https://cpr.heart.org' } },
      ],
    },
    secondaryLink: { text: 'Learn CPR', href: 'https://cpr.heart.org' },
    socialProof: 'Someone just donated to help save lives.',
    languages: [
      { id: 'en', label: 'English', href: '#english', lang: 'en', isCurrent: true },
      { id: 'es', label: 'Español', href: '#spanish', lang: 'es' },
    ],
    emergencyLink: {
      text: 'Heart Attack & Stroke Symptoms',
      href: '/heart-attack-and-stroke-symptoms',
    },
  },
  decorators: [
    (Story, context) => (
      <div style={{ minHeight: '200vh' }} className="bg-aha-surface-default-primary">
        <header>
          {context.parameters.emergencyBanner && (
            <EmergencyBanner
              enabled
              message="Emergency notice: Get the latest safety information for your community."
              icon="interface/alerts-feedback/alert-triangle"
              action={{ kind: 'text' }}
            />
          )}
          <Story />
          <nav
            aria-label="Global header navigation"
            className="bg-aha-surface-default-primary px-(--aha-spacing-inset-lg) pt-24 pb-(--aha-spacing-inset-lg)"
          >
            <a href="#main-content">Global header link</a>
          </nav>
        </header>
        <main id="main-content" className="p-(--aha-spacing-inset-xl)">
          <h1 className="text-heading-lg">Utility navigation</h1>
          <p className="text-body-md">
            Scroll to see the utility bar leave the viewport. Open either dropdown to blur this
            content.
          </p>
        </main>
      </div>
    ),
  ],
} satisfies Meta<typeof UtilityNavigation>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  globals: desktop,
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole('link', {
      name: 'Heart Attack & Stroke Symptoms',
    });
    await waitFor(() => expect(button.getBoundingClientRect().height).toBe(24));
    const style = canvasElement.ownerDocument.defaultView!.getComputedStyle(button);
    const tokenLength = (name: string) => {
      const value = style.getPropertyValue(name).trim();
      return (
        Number.parseFloat(value) *
        (value.endsWith('rem')
          ? Number.parseFloat(
              canvasElement.ownerDocument.defaultView!.getComputedStyle(
                canvasElement.ownerDocument.documentElement
              ).fontSize
            )
          : 1)
      );
    };
    expect(Number.parseFloat(style.paddingTop)).toBe(tokenLength('--aha-spacing-inset-xs'));
    expect(Number.parseFloat(style.paddingBottom)).toBe(tokenLength('--aha-spacing-inset-xs'));
    expect(Number.parseFloat(style.paddingLeft)).toBe(tokenLength('--aha-spacing-inset-sm'));
    expect(Number.parseFloat(style.paddingRight)).toBe(tokenLength('--aha-spacing-inset-sm'));
  },
};
export const XL: Story = {
  tags: ['!dev'],
  globals: { viewport: { value: 'xl', isRotated: false } },
  play: Desktop.play,
};
export const Tablet: Story = {
  tags: ['!dev'],
  globals: { viewport: { value: 'md', isRotated: false } },
};
export const Mobile: Story = {
  globals: { viewport: { value: 'mobile', isRotated: false } },
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation', { name: 'Utility navigation' });
    const symptomsLink = within(nav).getByRole('link', {
      name: 'Heart Attack & Stroke Symptoms',
    });
    await expect(symptomsLink).toBeVisible();
    await expect(getComputedStyle(symptomsLink).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    await expect(getComputedStyle(symptomsLink, '::before').display).toBe('none');
    await expect(getComputedStyle(symptomsLink).color).toBe(getComputedStyle(nav).color);
    await expect(within(nav).queryByRole('button', { name: 'American Heart Sites' })).toBeNull();
    await expect(within(nav).queryByRole('link', { name: 'Learn CPR' })).toBeNull();
    await expect(within(nav).queryByRole('button', { name: 'English' })).toBeNull();
    await expect(
      within(nav).queryByText('Someone just donated to help save lives.')
    ).not.toBeVisible();
  },
};

export const Selected: Story = {
  globals: desktop,
  args: { secondaryLink: { text: 'Learn CPR', href: '#cpr', isCurrent: true } },
};

/** The bar sits directly under an Emergency Banner, which stays visible here. */
export const WithEmergencyBanner: Story = {
  tags: ['!dev'],
  globals: desktop,
  parameters: { emergencyBanner: true },
  // A banner dismissed in another story stays dismissed for the session.
  beforeEach: () => {
    window.sessionStorage.removeItem(EMERGENCY_BANNER_SESSION_KEY);
    return () => {
      window.sessionStorage.removeItem(EMERGENCY_BANNER_SESSION_KEY);
    };
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole('navigation', { name: 'Utility navigation' });
    const banner = canvas.getByRole('region', { name: 'Emergency notice' });
    await expect(getComputedStyle(nav).position).toBe('absolute');
    await waitFor(() =>
      expect(nav.getBoundingClientRect().top).toBe(banner.getBoundingClientRect().bottom)
    );
    const language = canvas.getByRole('button', { name: 'English' });
    await userEvent.click(language);
    const overlay = canvasElement.querySelector<HTMLElement>('[data-utility-overlay]')!;
    await waitFor(() => expect(getComputedStyle(overlay).backdropFilter).toContain('blur('));
    const dismiss = canvas.getByRole('button', { name: 'Dismiss emergency notice' });
    const rect = dismiss.getBoundingClientRect();
    expect(
      dismiss.contains(
        canvasElement.ownerDocument.elementFromPoint(
          rect.left + rect.width / 2,
          rect.top + rect.height / 2
        )
      )
    ).toBe(true);
    await userEvent.keyboard('{Escape}');
    await expect(language).toHaveAttribute('aria-expanded', 'false');
  },
};
