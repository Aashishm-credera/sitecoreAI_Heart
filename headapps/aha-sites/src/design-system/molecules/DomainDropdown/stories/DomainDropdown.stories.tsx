import type { Decorator, Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { DomainDropdown } from '@/design-system/molecules/DomainDropdown';
import { americanHeartSites } from './domain-dropdown.fixtures';

const LABEL = 'American Heart Sites';

/** A plain red bar standing in for the Utility Navigation (#242380), which places the dropdown. */
const inUtilityBar: Decorator = (Story) => (
  <div className="flex rounded-b-(--aha-radius-10) bg-aha-surface-brand-brand-1 px-(--aha-spacing-inset-sm) py-(--aha-spacing-inset-xs)">
    <Story />
  </div>
);

const openPanel = async (canvasElement: HTMLElement) => {
  const body = within(canvasElement.ownerDocument.body);
  const trigger = body.getByRole('button', { name: LABEL });
  await userEvent.click(trigger);
  const panel = await body.findByRole('dialog', { name: LABEL });
  return { body, trigger, panel };
};

const meta = {
  title: 'Molecules/Domain Dropdown',
  component: DomainDropdown,
  args: americanHeartSites,
  // Figma defines it for lg and xl only; below lg the Global Navigation drawer lists the sites.
  globals: { viewport: { value: 'lg', isRotated: false } },
  decorators: [inUtilityBar],
  parameters: {
    layout: 'fullscreen',
    a11y: {
      // The panel renders in a portal, so scan the whole body, without Base UI's focus guards.
      context: { include: ['body'], exclude: ['[data-base-ui-focus-guard]'] },
    },
  },
  argTypes: {
    label: { control: 'text' },
    disclaimer: { control: 'text' },
    items: { control: 'object' },
  },
} satisfies Meta<typeof DomainDropdown>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Closed, as the Utility Navigation shows it. */
export const Default: Story = {};

/** Open: the disclaimer, then the sites, focus on the first. */
export const Open: Story = {
  play: async ({ canvasElement }) => {
    const { trigger, panel } = await openPanel(canvasElement);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(panel).toHaveAccessibleDescription(/open in a new tab/);
    // Visible once Transition A has faded the panel in.
    await waitFor(() => expect(within(panel).getByRole('list', { name: LABEL })).toBeVisible());

    // Focus moves onto the first site, past the disclaimer, which never takes focus.
    const first = within(panel).getByRole('link', { name: 'Professional Heart Daily' });
    await waitFor(() => expect(first).toHaveFocus());
    // The title names the site; its domain and description are read after it, with no extra stop.
    await expect(first).toHaveAccessibleDescription(/^professional\.heart\.org For clinicians/);
    await userEvent.tab();
    await expect(within(panel).getByRole('link', { name: 'CPR & First Aid' })).toHaveFocus();
  },
};

/** Copy wraps onto new lines rather than truncating, a long domain included. */
export const LongCopy: Story = {
  args: {
    items: [
      {
        id: 'long',
        title: 'American Heart Association Professional Education and Continuing Medical Education',
        description:
          'Accredited courses, live and on-demand webinars, and certificates for physicians, nurses, pharmacists and allied health professionals.',
        link: { href: 'https://professional-education.learning.heartandstrokeassociation.org' },
      },
      ...americanHeartSites.items,
    ],
  },
  play: async ({ canvasElement }) => {
    const { panel } = await openPanel(canvasElement);
    // Nothing sticks out sideways: the panel's scroller has no horizontal overflow.
    const scroller = panel.firstElementChild;
    await expect(scroller).not.toBeNull();
    await expect(scroller?.scrollWidth).toBe(scroller?.clientWidth);
  },
};
