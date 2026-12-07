import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { GlobalFooter } from '..';
import { GlobalFooterBackendExample, GlobalFooterDocumentation } from './GlobalFooterDocumentation';
import { footerExample } from './footer.fixtures';

const meta = {
  title: 'Organisms/Global Footer',
  component: GlobalFooter,
  args: footerExample,
  tags: ['!autodocs'],
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta<typeof GlobalFooter>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Docs: Story = {
  render: () => <GlobalFooterDocumentation />,
};

export const BackendRendering: Story = {
  render: () => <GlobalFooterBackendExample />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('heading', { name: 'Backend rendering contract' })).toBeVisible();
    await expect(canvas.getByRole('contentinfo')).toBeInTheDocument();
    await expect(canvas.getByRole('navigation', { name: 'Footer navigation' })).toBeVisible();
    await expect(
      canvas.getByRole('link', { name: 'American Heart Association home' })
    ).toBeVisible();
    await expect(canvas.getByRole('link', { name: 'Contact our team' })).toBeVisible();
    const copyright = canvas.getByText('Copyright example supplied by Sitecore.');
    await expect(copyright).toBeVisible();
    // Tab reaches links and buttons only; authored text is read, not focused.
    const footer = canvas.getByRole('contentinfo');
    await expect(footer.querySelector('[tabindex="0"]:not(a,button)')).toBeNull();
    const controls = Array.from(footer.querySelectorAll<HTMLElement>('a[href],button')).filter(
      (element) => element.checkVisibility() && !element.closest('[hidden],[inert]')
    );
    const start = document.createElement('button');
    start.textContent = 'Start backend keyboard check';
    footer.before(start);
    start.focus();
    try {
      for (const control of controls) {
        await userEvent.tab();
        await expect(control).toHaveFocus();
        await expect(getComputedStyle(control).outlineStyle).toBe('solid');
        await expect(parseFloat(getComputedStyle(control).outlineWidth)).toBeGreaterThanOrEqual(2);
      }
      for (const control of controls.slice(0, -1).reverse()) {
        await userEvent.tab({ shift: true });
        await expect(control).toHaveFocus();
      }
    } finally {
      start.remove();
    }
  },
};

// Real Tab traversal through every link, button and accordion trigger, with token focus styles.
const checkKeyboard: NonNullable<Story['play']> = async ({ canvas, canvasElement }) => {
  const footer = canvas.getByRole('contentinfo');
  const compact = window.matchMedia('(width < 64rem)').matches;
  const width = window.innerWidth;
  const expectedMargin = width < 480 ? 20 : width < 1024 ? 32 : width < 1600 ? 64 : 96;
  const upperContainer = footer.querySelector('nav > div')!;
  await expect(getComputedStyle(upperContainer).paddingLeft).toBe(`${expectedMargin}px`);
  await expect(
    getComputedStyle(canvas.getByRole('img', { name: 'American Heart Association home' })).height
  ).toBe(compact ? '48px' : '56px');
  const women = compact
    ? canvas.getByRole('button', { name: 'For Women' })
    : canvas.getByRole('link', { name: 'For Women' });
  const expectIconColor = async (control: HTMLElement, color: string) => {
    const icon = Array.from(control.querySelectorAll<HTMLElement>('[data-aha-icon]')).find(
      (element) => element.checkVisibility()
    );
    await expect(icon).toBeDefined();
    await expect(getComputedStyle(icon!).backgroundColor).toBe(color);
  };
  await expect(
    canvas.getByRole('heading', { level: 2, name: 'American Heart Association resources' })
  ).toBeInTheDocument();
  const logo = canvas.getByRole('link', { name: 'American Heart Association home' });
  await expect(logo).toHaveAttribute('href', '/');
  await expect(logo).not.toHaveAttribute('target', '_blank');
  const mission = canvas.getByText('Together, we advance health & hope for every heart.');
  const primaryColumn = footer.querySelector('.footer-primary-column')!;
  const missionBounds = mission.getBoundingClientRect();
  await expect(missionBounds.right).toBeLessThanOrEqual(
    primaryColumn.getBoundingClientRect().right + 1
  );
  const firstLink = canvas.getByRole('link', { name: 'Explore Health Information' });
  const secondLink = canvas.getByRole('link', { name: 'Find Help & Care' });
  if (compact && width >= 480) {
    await expect(getComputedStyle(firstLink.querySelector('span')!).fontSize).toBe('17px');
    await expect(getComputedStyle(secondLink.querySelector('span')!).fontSize).toBe('15px');
  }
  await expect(footer.querySelector('[tabindex="0"]:not(a,button)')).toBeNull();
  const visibleControls = () =>
    Array.from(footer.querySelectorAll<HTMLElement>('a[href], button')).filter(
      (element) => element.checkVisibility() && !element.closest('[hidden], [inert]')
    );
  // Establish the starting point without directly focusing any footer control.
  const start = document.createElement('button');
  start.textContent = 'Start keyboard check';
  canvasElement.prepend(start);
  start.focus();
  try {
    if (compact) {
      await expect(women).toHaveAttribute('aria-expanded', 'false');
      await expect(canvas.getByText('Emergency Symptoms in Women')).not.toBeVisible();
      for (const control of footer.querySelectorAll<HTMLElement>(
        '[data-slot="accordion-trigger"]'
      )) {
        await expectIconColor(control, 'rgb(121, 120, 117)');
      }
    }
    for (const control of visibleControls()) {
      await userEvent.tab();
      await expect(control, `Forward Tab to ${control.textContent}`).toHaveFocus();
      await expect(control).toBeVisible();
      await expect(control.matches(':focus-visible')).toBe(true);
      // Accordion triggers paint the shared ring around their whole card.
      const ringed =
        control.dataset.slot === 'accordion-trigger'
          ? control.closest<HTMLElement>('[data-slot="accordion-item"]')!
          : control;
      const style = getComputedStyle(ringed);
      await expect(style.outlineStyle).toBe('solid');
      await expect(parseFloat(style.outlineWidth)).toBeGreaterThanOrEqual(2);
      if (control === women && compact) {
        await userEvent.keyboard('{Enter}');
        await expect(women).toHaveAttribute('aria-expanded', 'true');
        await expectIconColor(women, 'rgb(62, 59, 55)');
        const item = women.closest<HTMLElement>('[data-slot="accordion-item"]')!;
        // Compare the expanded card against its theme token, including themed previews.
        const swatch = document.createElement('span');
        swatch.hidden = true;
        swatch.style.backgroundColor = 'var(--aha-surface-default-primary-hover)';
        footer.append(swatch);
        try {
          await waitFor(() =>
            expect(getComputedStyle(item).backgroundColor).toBe(
              getComputedStyle(swatch).backgroundColor
            )
          );
          await expect(parseFloat(getComputedStyle(item).borderRadius)).toBeGreaterThan(0);
        } finally {
          swatch.remove();
        }
        // Traverse all exposed text and actions before the next accordion trigger.
        const panel = document.getElementById(women.getAttribute('aria-controls')!);
        for (const stop of Array.from(
          panel!.querySelectorAll<HTMLElement>('a[href], button')
        ).filter((element) => element.checkVisibility())) {
          await userEvent.tab();
          await expect(stop).toHaveFocus();
          await expect(getComputedStyle(stop).outlineStyle).toBe('solid');
        }
      }
      if (compact && control === canvas.queryByRole('button', { name: 'For Business' })) {
        await userEvent.keyboard(' ');
        await expect(control).toHaveAttribute('aria-expanded', 'true');
        await expectIconColor(control, 'rgb(62, 59, 55)');
        await expect(women).toHaveAttribute('aria-expanded', 'true');
        await userEvent.keyboard(' ');
        await expect(control).toHaveAttribute('aria-expanded', 'false');
        await expectIconColor(control, 'rgb(121, 120, 117)');
        await waitFor(() =>
          expect(document.getElementById(control.getAttribute('aria-controls')!)).not.toBeVisible()
        );
      } else if (compact && control !== women && control.dataset.slot === 'accordion-trigger') {
        await userEvent.keyboard('{Enter}');
        await expect(control).toHaveAttribute('aria-expanded', 'true');
        await expectIconColor(control, 'rgb(62, 59, 55)');
        await userEvent.keyboard('{Enter}');
        await expect(control).toHaveAttribute('aria-expanded', 'false');
        await expectIconColor(control, 'rgb(121, 120, 117)');
        await waitFor(() =>
          expect(document.getElementById(control.getAttribute('aria-controls')!)).not.toBeVisible()
        );
      }
    }
    for (const control of visibleControls().slice(0, -1).reverse()) {
      await userEvent.tab({ shift: true });
      await expect(control, `Reverse Tab to ${control.textContent}`).toHaveFocus();
    }
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  } finally {
    start.remove();
  }
};
export const Gallery: Story = {
  args: footerExample,
  parameters: {
    chromatic: { viewports: [294, 390, 479, 480, 768, 1023, 1024, 1280, 1599, 1600, 1778] },
  },
};
export const Tablet: Story = {
  tags: ['!dev'],
  args: footerExample,
  globals: { viewport: { value: 'md', isRotated: false } },
  play: checkKeyboard,
};
export const Desktop: Story = {
  args: footerExample,
  globals: { viewport: { value: 'lg', isRotated: false } },
  play: checkKeyboard,
};
// Exercise both sides of every design breakpoint, including the reported iPad width.
const boundaryStory = (width: number): Story => ({
  tags: ['!dev'],
  args: footerExample,
  globals: { viewport: { value: 'boundary', isRotated: false } },
  parameters: {
    viewport: {
      options: {
        boundary: {
          name: `${width}px boundary check`,
          styles: { width: `${width}px`, height: '900px' },
        },
      },
    },
  },
  play: checkKeyboard,
});
export const VeryNarrowMobile = boundaryStory(294);
export const ReportedSmallViewport = boundaryStory(425);
export const MobileBoundary = boundaryStory(479);
export const NarrowTablet = boundaryStory(480);
export const TabletBoundary = boundaryStory(1023);
export const NarrowDesktop = boundaryStory(1024);
export const DesktopBoundary = boundaryStory(1599);
export const WideDesktop = boundaryStory(1778);
export const LargeDesktop: Story = {
  tags: ['!dev'],
  args: footerExample,
  globals: { viewport: { value: 'xl', isRotated: false } },
  play: checkKeyboard,
};
export const Mobile: Story = {
  args: footerExample,
  globals: { viewport: { value: 'mobile', isRotated: false } },
  parameters: { chromatic: { viewports: [294] } },
  play: checkKeyboard,
};
export const UnlinkedLogoKeyboard: Story = {
  tags: ['!dev'],
  args: { ...footerExample, homeLink: undefined, logoLabel: 'American Heart Association' },
  globals: { viewport: { value: 'mobile', isRotated: false } },
  play: async ({ canvas, canvasElement }) => {
    // Without a homepage link the logo is an image, not a Tab stop: Tab skips it and the text
    // after it, straight to the first control.
    const logo = canvas.getByRole('img', { name: 'American Heart Association' });
    await expect(logo).not.toHaveAttribute('tabindex');
    await expect(logo.closest('a')).toBeNull();
    const footer = canvas.getByRole('contentinfo');
    const first = Array.from(footer.querySelectorAll<HTMLElement>('a[href], button')).find(
      (element) => element.checkVisibility() && !element.closest('[hidden], [inert]')
    )!;
    const start = document.createElement('button');
    start.textContent = 'Start logo keyboard check';
    canvasElement.prepend(start);
    start.focus();
    try {
      await userEvent.tab();
      await expect(first).toHaveFocus();
      await userEvent.tab({ shift: true });
      await expect(start).toHaveFocus();
    } finally {
      start.remove();
    }
  },
};
export const Playground: Story = {
  args: footerExample,
  parameters: { controls: { disable: false } },
  argTypes: {
    heading: { control: 'object' },
    navigationLabel: { control: 'text' },
    logoLabel: { control: 'text' },
    DescriptionField: { control: 'object' },
    LogoField: { control: 'object' },
    homeLink: { control: 'object' },
    TopColumns: { control: false },
    BottomRows: { control: false },
  },
};
