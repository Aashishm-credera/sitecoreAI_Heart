import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { readLengthToken } from '@/design-system/lib/css-length';
import { EMERGENCY_BANNER_SESSION_KEY } from '@/design-system/organisms/EmergencyBanner/emergency-banner-session';
import { GlobalNavigation } from '@/design-system/organisms/GlobalNavigation';
import { labels, logo, megaMenus, topRight, utility } from './global-navigation.fixtures';
import { GlobalNavigationDemoPage, type DemoHeader } from './GlobalNavigationDemoPage';

const desktop = { viewport: { value: 'lg', isRotated: false } };
const mobile = { viewport: { value: 'mobile', isRotated: false } };
const BACK = 'Back to previous menu';

/**
 * The floating bar sits inset-xl under the Utility Navigation, or under the top of the header
 * (below any Emergency Banner) when there is no utility bar.
 */
const expectFloatingBelow = async (
  canvasElement: HTMLElement,
  above: 'utility' | 'banner' | 'page'
) => {
  const doc = canvasElement.ownerDocument;
  const nav = within(canvasElement).getByRole('navigation', { name: 'Main' });
  const edge = {
    utility: () => doc.querySelector('[data-utility-navigation]')?.getBoundingClientRect().bottom,
    banner: () =>
      within(canvasElement)
        .getByRole('region', { name: 'Emergency notice' })
        .getBoundingClientRect().bottom,
    page: () => doc.querySelector('header')?.getBoundingClientRect().top,
  }[above];
  await waitFor(() =>
    expect(Math.round(nav.getBoundingClientRect().top)).toBe(
      Math.round((edge() ?? Number.NaN) + readLengthToken(nav, '--aha-spacing-inset-xl'))
    )
  );
};

const meta = {
  title: 'Organisms/Global Navigation',
  component: GlobalNavigation,
  // Each story is a fixed bar over a whole page, which a stacked Docs page cannot show, so the
  // Docs page is GlobalNavigation.mdx.
  tags: ['!autodocs'],
  args: {
    label: 'Main',
    logo,
    labels,
    topRight,
    utility,
    children: megaMenus,
    isEditing: false,
    // High Blood Pressure, in Explore Health Information > Conditions.
    currentPath: '/conditions/1',
  },
  argTypes: {
    children: { control: false },
    topRight: { control: false },
    utility: { control: false },
    logo: { control: false },
  },
  parameters: { layout: 'fullscreen', header: {} satisfies DemoHeader },
  // A banner dismissed in another story stays dismissed for the session.
  beforeEach: () => sessionStorage.removeItem(EMERGENCY_BANNER_SESSION_KEY),
  decorators: [
    (Story, { parameters }) => (
      <GlobalNavigationDemoPage {...parameters.header}>
        <Story />
      </GlobalNavigationDemoPage>
    ),
  ],
} satisfies Meta<typeof GlobalNavigation>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Closed, floating below the utility bar. Scroll the canvas to dock it. */
export const Desktop: Story = {
  globals: desktop,
  play: ({ canvasElement }) => expectFloatingBelow(canvasElement, 'utility'),
};

/** A mega menu open: its columns, the bottom link, and the page behind blurred and inert. */
export const DesktopMegaMenu: Story = {
  globals: desktop,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Explore Health Information' });

    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await waitFor(() => expect(canvas.getByRole('link', { name: 'Heart Failure' })).toBeVisible());
    await waitFor(() =>
      expect(canvas.getByRole('link', { name: /Take a health assessment/ })).toBeVisible()
    );
    // Page Link List headings are plain text, out of the tab order.
    await expect(canvas.getByRole('list', { name: 'Conditions' })).toBeVisible();
    await expect(canvas.queryByRole('link', { name: 'Conditions' })).toBeNull();
    // Main content leaves the tab order while the menu is open.
    await expect(canvasElement.querySelector('main')).toHaveAttribute('inert');
  },
};

// Keyboard checks only, hidden from the sidebar; the test run still includes it.
export const DesktopSwitchAndEscape: Story = {
  tags: ['!dev'],
  globals: desktop,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const health = canvas.getByRole('button', { name: 'Explore Health Information' });
    const support = canvas.getByRole('button', { name: 'Find Help & Support' });

    await userEvent.click(health);
    await userEvent.click(support);
    await expect(health).toHaveAttribute('aria-expanded', 'false');
    await expect(support).toHaveAttribute('aria-expanded', 'true');

    // Escape closes the menu and hands focus back to the level 1 link that opened it.
    (await canvas.findByRole('link', { name: 'Telehealth' })).focus();
    await userEvent.keyboard('{Escape}');
    await expect(support).toHaveAttribute('aria-expanded', 'false');
    await expect(support).toHaveFocus();
    await expect(canvasElement.querySelector('main')).not.toHaveAttribute('inert');
  },
};

/** Right-aligned: the secondary level 1 link, with Global Nav Ext Links in its menu. */
export const DesktopProfessionals: Story = {
  globals: desktop,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Are you a professional?' }));
    await expect(
      await canvas.findByRole('link', { name: /Professional Heart Daily/ })
    ).toHaveAttribute('target', '_blank');
  },
};

/** Closed: Menu, logo, Donate and Search. */
export const Mobile: Story = {
  globals: mobile,
  play: ({ canvasElement }) => expectFloatingBelow(canvasElement, 'utility'),
};

/** The drawer open at level 1, with the utility items under the menus. */
export const MobileMenu: Story = {
  globals: mobile,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole('button', { name: 'Open main menu' });

    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(toggle).toHaveAccessibleName('Close main menu');
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Explore Health Information' })).toBeVisible()
    );
    await waitFor(() =>
      expect(canvas.getByRole('link', { name: 'Learn CPR (opens in a new tab)' })).toBeVisible()
    );
  },
};

/** A menu's level 2: its lists, Cards and the menu's own link at the top. */
export const MobileLevel2: Story = {
  globals: mobile,
  play: async (context) => {
    await MobileMenu.play?.(context);
    const canvas = within(context.canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Explore Health Information' }));
    await waitFor(() => expect(canvas.getByRole('button', { name: BACK })).toHaveFocus());
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Conditions' })).toBeVisible());
    await waitFor(() =>
      expect(canvas.getByRole('link', { name: 'Explore Health Information' })).toBeVisible()
    );
  },
};

/** A list's level 3: only that list's links. */
export const MobileLevel3: Story = {
  globals: mobile,
  play: async (context) => {
    await MobileLevel2.play?.(context);
    const canvas = within(context.canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Conditions' }));
    await waitFor(() => expect(canvas.getByRole('button', { name: BACK })).toHaveFocus());
    await waitFor(() => expect(canvas.getByRole('list', { name: 'Conditions' })).toBeVisible());
    await waitFor(() => expect(canvas.getByRole('link', { name: 'Heart Failure' })).toBeVisible());
    await expect(canvas.queryByRole('link', { name: /Take a health assessment/ })).toBeNull();
  },
};

// Keyboard checks only, hidden from the sidebar; the test run still includes it.
export const MobileBackAndClose: Story = {
  tags: ['!dev'],
  globals: mobile,
  play: async (context) => {
    await MobileLevel3.play?.(context);
    const canvas = within(context.canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: BACK }));
    await waitFor(() => expect(canvas.getByRole('button', { name: BACK })).toHaveFocus());
    await userEvent.click(canvas.getByRole('button', { name: BACK }));
    await waitFor(() =>
      expect(canvas.getByRole('button', { name: 'Explore Health Information' })).toHaveFocus()
    );

    await userEvent.keyboard('{Escape}');
    await expect(canvas.getByRole('button', { name: 'Open main menu' })).toHaveFocus();
  },
};

/** The American Heart Sites level, the Domain Dropdown's sites in the drawer. */
export const MobileSites: Story = {
  globals: mobile,
  play: async (context) => {
    await MobileMenu.play?.(context);
    const canvas = within(context.canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'American Heart Sites' }));
    await waitFor(() =>
      expect(canvas.getByRole('link', { name: /Professional Heart Daily/ })).toBeVisible()
    );
  },
};

/** The language level, the current language marked. */
export const MobileLanguage: Story = {
  globals: mobile,
  play: async (context) => {
    await MobileMenu.play?.(context);
    const canvas = within(context.canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Language: English' }));
    await waitFor(() => expect(canvas.getByRole('link', { name: 'Español' })).toBeVisible());
    await expect(canvas.getByRole('link', { name: 'English' })).toHaveAttribute(
      'aria-current',
      'true'
    );
  },
};

/** An Emergency Banner above the Utility Navigation pushes both bars down. */
export const DesktopWithEmergencyBanner: Story = {
  globals: desktop,
  parameters: { header: { emergencyBanner: true } satisfies DemoHeader },
  play: async ({ canvasElement }) => {
    const banner = within(canvasElement).getByRole('region', { name: 'Emergency notice' });
    const utility = canvasElement.ownerDocument.querySelector('[data-utility-navigation]');
    await expect(Math.round(utility?.getBoundingClientRect().top ?? 0)).toBe(
      Math.round(banner.getBoundingClientRect().bottom)
    );
    await expectFloatingBelow(canvasElement, 'utility');
  },
};

export const MobileWithEmergencyBanner: Story = {
  ...DesktopWithEmergencyBanner,
  globals: mobile,
};

/** A Header without a Utility Navigation: the bar floats from the top of the page. */
export const DesktopWithoutUtilityNavigation: Story = {
  tags: ['!dev'],
  globals: desktop,
  parameters: { header: { utilityNavigation: false } satisfies DemoHeader },
  play: ({ canvasElement }) => expectFloatingBelow(canvasElement, 'page'),
};

/** A banner but no Utility Navigation: the bar floats under the banner. */
export const DesktopWithEmergencyBannerOnly: Story = {
  tags: ['!dev'],
  globals: desktop,
  parameters: { header: { emergencyBanner: true, utilityNavigation: false } satisfies DemoHeader },
  play: ({ canvasElement }) => expectFloatingBelow(canvasElement, 'banner'),
};

// Keyboard checks only, hidden from the sidebar; the test run still includes it.
export const DesktopTabOut: Story = {
  tags: ['!dev'],
  globals: desktop,
  parameters: { header: { emergencyBanner: true } satisfies DemoHeader },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const health = canvas.getByRole('button', { name: 'Explore Health Information' });
    await userEvent.click(health);
    await expect(health).toHaveAttribute('aria-expanded', 'true');

    // Back past the logo, out of the nav into the Utility Navigation: the menu closes.
    await userEvent.tab({ shift: true });
    await expect(health).toHaveAttribute('aria-expanded', 'true');
    await userEvent.tab({ shift: true });
    await expect(
      canvas.getByRole('link', { name: 'Heart Attack & Stroke Symptoms' })
    ).toHaveFocus();
    await expect(health).toHaveAttribute('aria-expanded', 'false');
    await expect(canvasElement.querySelector('main')).not.toHaveAttribute('inert');
  },
};

// Keyboard checks only, hidden from the sidebar; the test run still includes it.
export const MobileTabOut: Story = {
  tags: ['!dev'],
  globals: mobile,
  parameters: { header: { emergencyBanner: true } satisfies DemoHeader },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole('button', { name: 'Open main menu' });
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');

    // Moving between drawer levels keeps it open; leaving the nav closes it.
    await userEvent.click(canvas.getByRole('button', { name: 'Explore Health Information' }));
    await waitFor(() => expect(canvas.getByRole('button', { name: BACK })).toHaveFocus());
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    toggle.focus();
    await userEvent.tab({ shift: true });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  },
};

// Keyboard checks only, hidden from the sidebar; the test run still includes it.
export const DesktopFocusFromOutside: Story = {
  tags: ['!dev'],
  globals: desktop,
  parameters: { header: { emergencyBanner: true } satisfies DemoHeader },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const health = canvas.getByRole('button', { name: 'Explore Health Information' });
    await userEvent.click(health);
    await expect(health).toHaveAttribute('aria-expanded', 'true');

    // The skip link stays usable while a menu is open; only the page behind is inert.
    const skipLink = canvas.getByRole('link', { name: 'Skip to main content' });
    await expect(skipLink.closest('[inert]')).toBeNull();
    await expect(canvasElement.querySelector('main')).toHaveAttribute('inert');

    // Tabbing in from the address bar lands on the first thing in the page, not in the menu.
    canvas.getByRole('link', { name: /Wildfire emergency/ }).focus();
    await waitFor(() => expect(health).toHaveAttribute('aria-expanded', 'false'));
    await expect(canvasElement.querySelector('main')).not.toHaveAttribute('inert');
  },
};

/** The accessible names Tab reaches, in order, from the top of the page. */
const tabOrder = async (canvasElement: HTMLElement, stops: number) => {
  const doc = canvasElement.ownerDocument;
  const names: string[] = [];
  for (let stop = 0; stop < stops; stop++) {
    await userEvent.tab();
    const element = doc.activeElement;
    names.push(
      (element?.getAttribute('aria-label') ?? element?.textContent ?? '')
        .replace(/\s+/g, ' ')
        .trim()
    );
  }
  return names;
};

// Keyboard checks only, hidden from the sidebar; the test run still includes it. The whole
// header's Tab order: skip link, banner, Utility Navigation, then the nav. Update it on purpose.
export const DesktopTabOrder: Story = {
  tags: ['!dev'],
  globals: desktop,
  parameters: { header: { emergencyBanner: true } satisfies DemoHeader },
  play: async ({ canvasElement }) => {
    await expect(await tabOrder(canvasElement, 15)).toEqual([
      'Skip to main content',
      'Wildfire emergency: Get safety information and lorem ipsum',
      'Dismiss emergency notice',
      'American Heart Sites',
      'Learn CPR',
      'English',
      'Heart Attack & Stroke Symptoms',
      'American Heart Association home',
      'Explore Health Information',
      'Find Help & Support',
      'Get Involved',
      'About Us',
      'Are you a professional?',
      'Donate',
      'Search heart.org',
    ]);
  },
};

// Keyboard checks only, hidden from the sidebar; the test run still includes it.
export const MobileTabOrder: Story = {
  tags: ['!dev'],
  globals: mobile,
  parameters: { header: { emergencyBanner: true } satisfies DemoHeader },
  play: async ({ canvasElement }) => {
    await expect(await tabOrder(canvasElement, 8)).toEqual([
      'Skip to main content',
      'Wildfire emergency: Get safety information and lorem ipsum',
      'Dismiss emergency notice',
      'Heart Attack & Stroke Symptoms',
      'Open main menu',
      'American Heart Association home',
      'Donate',
      'Search heart.org',
    ]);
  },
};

// Keyboard checks only, hidden from the sidebar; the test run still includes it. Dismissing the
// banner from the keyboard hands focus on, rather than dropping it to the page body.
export const DesktopDismissBanner: Story = {
  tags: ['!dev'],
  globals: desktop,
  parameters: { header: { emergencyBanner: true } satisfies DemoHeader },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    canvas.getByRole('button', { name: 'Dismiss emergency notice' }).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(canvas.queryByRole('region', { name: 'Emergency notice' })).toBeNull()
    );
    await expect(canvas.getByRole('button', { name: 'American Heart Sites' })).toHaveFocus();
  },
};

export const MobileDismissBanner: Story = {
  ...DesktopDismissBanner,
  // Storybook reads tags from the source, not through the spread: hidden, still tested.
  tags: ['!dev'],
  globals: mobile,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    canvas.getByRole('button', { name: 'Dismiss emergency notice' }).focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() =>
      expect(canvas.queryByRole('region', { name: 'Emergency notice' })).toBeNull()
    );
    await expect(
      canvas.getByRole('link', { name: 'Heart Attack & Stroke Symptoms' })
    ).toHaveFocus();
  },
};
