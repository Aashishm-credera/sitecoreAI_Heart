import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NavLinkList, type NavLink } from '@/design-system/organisms/NavLinkList';
import { CookieSettingsButton } from '../CookieSettingsButton';

const heading: NavLink = { id: 'legal', text: 'Legal' };
const links: NavLink[] = [
  { id: 'privacy', text: 'Privacy Policy', link: { href: '/privacy', target: '_blank' } },
  {
    id: 'cookies',
    text: 'Cookie Settings',
    opensCookieSettings: true,
  },
];

const render = (props: Partial<Parameters<typeof NavLinkList>[0]> = {}) =>
  renderToStaticMarkup(
    <NavLinkList variant="GlobalFooterInlineLinks" heading={heading} links={links} {...props} />
  );

describe('NavLinkList, Global Footer Inline Links variant', () => {
  it('renders a wrapping row of tertiary links under a visually hidden heading', () => {
    const html = render({ id: 'legal-links', className: 'extra' });
    expect(html).toMatch(/^<div id="legal-links" class="component nav-link-list[^"]*extra"/);
    expect(html).toContain('<h3 class="sr-only">Legal</h3>');
    expect(html).toContain('flex-wrap');
    expect(html).toContain('text-label-md font-bold text-aha-text-default-tertiary');
    expect(html).toContain('href="/privacy"');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it('renders the Cookie Settings Nav Link as a button', () => {
    const html = render();
    expect(html).toMatch(/<button type="button" aria-haspopup="dialog"[^>]*>.*?Cookie Settings/);
    // OneTrust's own class would bind a second handler that toggles the center closed again.
    expect(html).not.toContain('ot-sdk-show-settings');
  });

  it('keeps every link editable in Page Builder, the heading visible', () => {
    const html = render({
      isEditing: true,
      heading: { ...heading, field: { value: { href: '', text: 'Legal' } } },
      links: links.map((link) => ({ ...link, field: { value: { href: '', text: link.text } } })),
    });
    expect(html).not.toContain('sr-only');
    expect(html).not.toContain('<button');
    expect(html).toContain('Cookie Settings');
  });

  it('renders nothing without links', () => {
    expect(render({ links: [] })).toBe('');
  });
});

describe('CookieSettingsButton', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('opens the OneTrust preference center, and does nothing before the SDK loads', () => {
    const toggle = vi.fn();
    const element = CookieSettingsButton({ children: 'Cookie Settings' });
    const { onClick } = element.props as { onClick: () => void };

    vi.stubGlobal('window', {});
    expect(() => onClick()).not.toThrow();

    vi.stubGlobal('window', { OneTrust: { ToggleInfoDisplay: toggle } });
    onClick();
    expect(toggle).toHaveBeenCalledTimes(1);
  });
});
