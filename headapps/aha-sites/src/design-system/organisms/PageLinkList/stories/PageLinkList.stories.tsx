import type { Decorator, Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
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
import { PageLinkList } from '@/design-system/organisms/PageLinkList';
import { helpLinks, professionalLinks } from './page-link-list.fixtures';

const desktop = { viewport: { value: 'lg', isRotated: false } };
const MENU = 'Explore Health Information';

/** The Global Nav variants only work inside a Global Nav Mega Menu column, so they are shown there. */
const inMegaMenu: Decorator = (Story) => (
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
);

const openMenu = async (canvasElement: HTMLElement) => {
  const canvas = within(canvasElement);
  await userEvent.click(canvas.getByRole('button', { name: MENU }));
  return canvas;
};

const meta = {
  title: 'Organisms/Page Link List',
  component: PageLinkList,
  // Each variant needs a mega menu column around it, which a stacked Docs page with a shared
  // variant control cannot give it.
  tags: ['!autodocs'],
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    a11y: {
      // Panels render in a portal, so scan the whole body, without Base UI's focus guards.
      context: { include: ['body'], exclude: ['[data-base-ui-focus-guard]'] },
    },
  },
} satisfies Meta<typeof PageLinkList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Global Nav Icon Links: each Page Link's Image is its icon tile. */
export const GlobalNavIconLinks: Story = {
  args: helpLinks,
  globals: desktop,
  decorators: [inMegaMenu],
  play: async ({ canvasElement }) => {
    const canvas = await openMenu(canvasElement);
    await waitFor(() => expect(canvas.getByRole('link', { name: /Need help now/ })).toBeVisible());
    await expect(canvas.getByRole('button', { name: /Make a donation/ })).toHaveAttribute(
      'aria-haspopup',
      'dialog'
    );
  },
};

/** Global Nav Ext Links: bordered links to other sites, opening in a new tab. */
export const GlobalNavExtLinks: Story = {
  args: professionalLinks,
  globals: desktop,
  decorators: [inMegaMenu],
  play: async ({ canvasElement }) => {
    const canvas = await openMenu(canvasElement);
    await waitFor(() =>
      expect(canvas.getByRole('link', { name: /Professional Heart Daily/ })).toHaveAttribute(
        'target',
        '_blank'
      )
    );
  },
};

const footerLinks = [
  'Emergency Symptoms in Women',
  'Go Red for Women Campaigns',
  'Research & Information',
  'Life Stages',
].map((title, index) => ({
  id: `footer-${index}`,
  title,
  link: { href: `#footer-${index}` },
}));

/** FooterDefault: a simple bold link column. */
export const FooterDefault: Story = {
  args: {
    variant: 'FooterDefault',
    pageLinks: footerLinks.slice(0, 3),
  },
};

/** FooterLinks: a titled footer group with regular-weight child links. */
export const FooterLinks: Story = {
  args: {
    variant: 'FooterLinks',
    heading: 'For Women',
    pageLinks: footerLinks,
  },
};

/** GlobalFooterInlineLinks: the wrapping row of legal and policy links. */
export const GlobalFooterInlineLinks: Story = {
  args: {
    variant: 'GlobalFooterInlineLinks',
    heading: 'Legal',
    pageLinks: [
      'Sitemap',
      'Privacy Policy',
      'Medical Advice Disclaimer',
      'Accessibility Statement',
      'Copyright Policy',
      'Ethics Policy',
      'Conflict of Interest Policy',
      'Linking Policy',
    ].map((title, index) => ({
      id: `legal-${index}`,
      title,
      link: { href: `#legal-${index}` },
    })),
  },
};
