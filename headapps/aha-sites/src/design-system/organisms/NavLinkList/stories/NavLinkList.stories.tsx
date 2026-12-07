import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import {
  GlobalNavigation,
  GlobalNavigationColumn,
  GlobalNavigationMegaMenu,
} from '@/design-system/organisms/GlobalNavigation';
import {
  labels,
  logo,
} from '@/design-system/organisms/GlobalNavigation/stories/global-navigation.fixtures';
import { GlobalNavigationDemoPage } from '@/design-system/organisms/GlobalNavigation/stories/GlobalNavigationDemoPage';
import { NavLinkList, type NavLink } from '@/design-system/organisms/NavLinkList';

const desktop = { viewport: { value: 'lg', isRotated: false } };
const mobile = { viewport: { value: 'mobile', isRotated: false } };

const toLinks = (texts: string[]): NavLink[] =>
  texts.map((text) => ({
    id: text,
    text,
    link: { href: `/${text.toLowerCase().replace(/[^a-z]+/g, '-')}` },
  }));

const heading = (text: string): NavLink => ({ id: 'primary', text, link: { href: '/' } });

/** The footer's flat-list column: three flat lists, two in the Primary Links style. */
const FooterMainColumn = () => (
  <div className="grid min-w-0 content-start gap-(--aha-space-24) md:gap-aha-spacing-gap-2xl [&>.nav-link-list]:pb-aha-spacing-inset-xl">
    <NavLinkList
      variant="Default"
      className="nav-link-list-primary"
      links={toLinks([
        'Explore Health Information',
        'Find Help & Care',
        'Get Involved',
        'About Us',
        'Are you a Professional?',
      ])}
    />
    <NavLinkList
      variant="Default"
      className="nav-link-list-primary"
      links={toLinks([
        'Shop',
        'Careers',
        'News & Stories',
        'Media Newsroom',
        'Investor Information',
      ])}
    />
    <NavLinkList
      variant="Default"
      links={toLinks(['Learn CPR', 'Warning Symptoms', 'American Heart Sites'])}
    />
  </div>
);

/** A footer column of groups: accordion items on compact screens, flush against each other. */
const FooterGroupColumn = () => (
  <div className="grid min-w-0 content-start">
    <NavLinkList
      variant="Default"
      heading={heading('For Women')}
      exploreAllLabel="Explore All"
      links={toLinks([
        'Emergency Symptoms in Women',
        'Go Red For Women Campaigns',
        'Research & Information',
        'Life Stages',
        'Initiatives',
      ])}
    />
    <NavLinkList
      variant="Default"
      heading={heading('For Business')}
      exploreAllLabel="Explore All"
      links={toLinks(['Workplace Heart Health', 'Workplace Giving', 'Corporate Partnerships'])}
    />
  </div>
);

const meta = {
  title: 'Organisms/Nav Link List',
  component: NavLinkList,
  tags: ['!autodocs'],
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof NavLinkList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Default in the footer, wide: flat lists and groups side by side. */
export const Footer: Story = {
  args: { variant: 'Default', links: [] },
  globals: desktop,
  render: () => (
    <div className="grid grid-cols-1 gap-(--aha-spacing-gap-4xl) p-(--aha-spacing-inset-xl) lg:grid-cols-2">
      <FooterMainColumn />
      <FooterGroupColumn />
    </div>
  ),
};

/** Default in the footer, compact: groups become accordion items, flat lists stay as they are. */
export const FooterCompact: Story = {
  ...Footer,
  globals: mobile,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'For Women' });

    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.queryByRole('link', { name: 'Life Stages' })).toBeNull();
    // Flat lists are never collapsed.
    await expect(canvas.getByRole('link', { name: 'Learn CPR' })).toBeVisible();

    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByRole('link', { name: 'Life Stages' })).toBeVisible();
    // The heading row only toggles, so its page is linked inside the open group.
    await expect(canvas.getByRole('link', { name: 'Explore All For Women' })).toBeVisible();

    // Groups open independently: opening another keeps this one open (AC).
    const business = canvas.getByRole('button', { name: 'For Business' });
    await expect(business).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(business);
    await expect(business).toHaveAttribute('aria-expanded', 'true');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  },
};

/** Global Footer Inline Links: the footer's wrapping legal row, Cookie Settings last. */
export const FooterInlineLinks: Story = {
  args: {
    variant: 'GlobalFooterInlineLinks',
    heading: { id: 'legal', text: 'Legal' },
    links: [
      ...toLinks([
        'Sitemap',
        'Privacy Policy',
        'Medical Advice Disclaimer',
        'Accessibility Statement',
        'Copyright Policy',
        'Ethics Policy',
        'Conflict of Interest Policy',
        'Linking Policy',
        'Whistleblower Policy',
        'Content Editor Guidelines',
        'Suppliers & Providers',
        'State Fundraising Notices',
      ]),
      {
        id: 'cookies',
        text: 'Cookie Settings',
        opensCookieSettings: true,
      },
    ],
  },
  globals: desktop,
  render: (args) => (
    <div className="p-(--aha-spacing-inset-xl)">
      <NavLinkList {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('button', { name: 'Cookie Settings' })).toHaveAttribute(
      'aria-haspopup',
      'dialog'
    );
    await expect(canvas.getByRole('link', { name: 'Privacy Policy' })).toBeVisible();
  },
};

const MENU = 'Explore Health Information';

/** Global Nav Links in a mega menu column: a plain-text heading, its links and View All. */
export const GlobalNavLinks: Story = {
  args: {
    variant: 'GlobalNavLinks',
    id: 'conditions',
    heading: { id: 'primary', text: 'Conditions' },
    links: toLinks(['Heart Failure', 'High Blood Pressure', 'Cholesterol', 'Heart Attack']),
    viewAllLink: { id: 'view-all', text: '', link: { href: '/health-topics' } },
  },
  globals: desktop,
  decorators: [
    (Story) => (
      <GlobalNavigationDemoPage>
        <GlobalNavigation label="Main" logo={logo} labels={labels}>
          <GlobalNavigationMegaMenu
            id="health"
            menuLinkTitle={MENU}
            menuCta={{ text: MENU, href: '/health-topics' }}
          >
            <GlobalNavigationColumn>
              <Story />
            </GlobalNavigationColumn>
          </GlobalNavigationMegaMenu>
        </GlobalNavigation>
      </GlobalNavigationDemoPage>
    ),
  ],
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: MENU }));
    await expect(await canvas.findByRole('link', { name: 'Heart Failure' })).toBeVisible();
    await expect(canvas.getByRole('link', { name: labels.viewAll })).toBeVisible();
  },
};
