import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { NavLinkList, type NavLink } from '@/design-system/organisms/NavLinkList';

// Server rendering has no viewport; drive the wide/compact snapshot from the test.
const viewport = vi.hoisted(() => ({ wide: false }));
vi.mock('react', async (original) => ({
  ...(await original<typeof import('react')>()),
  useSyncExternalStore: (
    subscribe: (notify: () => void) => () => void,
    snapshot: () => boolean,
    serverSnapshot: () => boolean
  ) => {
    expect(serverSnapshot()).toBe(false);
    const cleanup = subscribe(vi.fn());
    expect(snapshot()).toBe(viewport.wide);
    cleanup();
    return viewport.wide;
  },
}));
const add = vi.fn();
const remove = vi.fn();
vi.stubGlobal('window', {
  matchMedia: () => ({
    matches: viewport.wide,
    addEventListener: add,
    removeEventListener: remove,
  }),
});

const links: NavLink[] = [
  { id: 'symptoms', text: 'Emergency Symptoms in Women', link: { href: '/symptoms' } },
  {
    id: 'go-red',
    text: 'Go Red For Women',
    link: { href: 'https://goredforwomen.org', target: '_blank' },
  },
];

const heading: NavLink = { id: 'primary', text: 'For Women', link: { href: '/women' } };

const count = (html: string, text: string) => html.split(text).length - 1;

describe('NavLinkList, Default variant without a heading', () => {
  const html = renderToStaticMarkup(
    <NavLinkList
      variant="Default"
      id="main-links"
      className="nav-link-list-primary"
      links={links}
    />
  );

  it('renders its links flat, with no accordion trigger', () => {
    expect(html).not.toContain('<button');
    expect(html).not.toContain('aria-expanded');
    expect(html).toContain('href="/symptoms"');
  });

  it('keeps the rendering id, the component class and the style on its root', () => {
    expect(html).toMatch(
      /^<div id="main-links"[^>]*class="component nav-link-list[^"]*nav-link-list-primary/
    );
  });

  it('styles its links from the Primary Links style class', () => {
    expect(html).toContain(
      'text-body-sm in-[.nav-link-list-primary]:text-label-md in-[.nav-link-list-primary]:font-bold'
    );
  });

  it('opens a new-tab link without handing over the opener', () => {
    expect(html).toContain('target="_blank" rel="noopener noreferrer"');
  });
});

describe('NavLinkList, Default variant with a heading on compact screens', () => {
  viewport.wide = false;
  const html = renderToStaticMarkup(
    <NavLinkList
      variant="Default"
      id="women"
      className="custom"
      heading={heading}
      links={links}
      exploreAllLabel="Explore All"
    />
  );

  it('starts collapsed, with a trigger that controls the hidden, inert panel', () => {
    const controls = html.match(/aria-controls="([^"]+)"/)?.[1];
    expect(html).toContain('aria-expanded="false"');
    expect(controls).toBeTruthy();
    expect(html).toMatch(new RegExp(`<div [^>]*hidden=""[^>]*id="${controls}"`));
    expect(html).toContain('inert=""');
    expect(html).toContain('text-heading-xs');
  });

  it('keeps the rendering id, the component class and the style on its root', () => {
    expect(html).toMatch(/^<div[^>]*id="women"/);
    expect(html).toMatch(/class="[^"]*component nav-link-list[^"]*custom/);
  });

  it('links to the Primary Link as "Explore All {heading}" before the links', () => {
    expect(html).toContain('Explore All For Women');
    expect(html.indexOf('Explore All')).toBeLessThan(html.indexOf('Emergency Symptoms'));
    expect(count(html, 'href="/women"')).toBe(2);
  });

  it('renders each link once', () => {
    expect(count(html, 'href="/symptoms"')).toBe(1);
  });

  it('follows viewport changes', () => {
    renderToStaticMarkup(<NavLinkList variant="Default" heading={heading} links={links} />);
    expect(add).toHaveBeenCalledWith('change', expect.any(Function));
    expect(remove).toHaveBeenCalledWith('change', expect.any(Function));
  });

  it('leaves Explore All out without a destination or a label', () => {
    const textHeading = renderToStaticMarkup(
      <NavLinkList
        variant="Default"
        heading={{ id: 'primary', text: 'For Women' }}
        links={links}
        exploreAllLabel="Explore All"
      />
    );
    const noLabel = renderToStaticMarkup(
      <NavLinkList variant="Default" heading={heading} links={links} />
    );
    expect(textHeading).not.toContain('Explore All');
    expect(textHeading).not.toContain('href="/women"');
    expect(noLabel).not.toContain('Explore All');
  });
});

describe('NavLinkList, Default variant with a heading on wide screens', () => {
  it('expands the same panel, with the heading linking to the Primary Link', () => {
    viewport.wide = true;
    const html = renderToStaticMarkup(
      <NavLinkList variant="Default" heading={heading} links={links} />
    );
    viewport.wide = false;
    expect(html).toContain('aria-expanded="true"');
    expect(html).not.toContain('inert=""');
    expect(html).toMatch(/<h3 data-nav-link-list-heading[^>]*><a [^>]*href="\/women"/);
    expect(count(html, '>Emergency Symptoms in Women<')).toBe(1);
  });
});

describe('NavLinkList, Default variant in Page Builder', () => {
  const field = { value: { href: '/women', text: 'For Women' } };
  const html = renderToStaticMarkup(
    <NavLinkList
      variant="Default"
      heading={{ ...heading, field }}
      links={[{ id: 'empty', text: '', field: { value: { href: '' } } }]}
      exploreAllLabel="Explore All"
      isEditing
    />
  );

  it('keeps groups expanded, with an editable heading and no trigger', () => {
    expect(html).not.toContain('<button');
    expect(html).not.toContain('hidden');
    expect(html).toMatch(/<h3[^>]*><a [^>]*href="\/women"/);
    expect(html).not.toContain('Explore All');
  });

  it('shows a placeholder for a link without text', () => {
    expect(html).toContain('[Add link]');
  });
});

describe('NavLinkList, Default variant with a script link', () => {
  it('never renders a javascript: href, even in Page Builder', () => {
    const html = renderToStaticMarkup(
      <NavLinkList
        variant="Default"
        links={[
          {
            id: 'script',
            text: 'Script',
            field: { value: { href: 'javascript:alert(1)', text: 'Script' } },
          },
        ]}
        isEditing
      />
    );
    expect(html).not.toContain('javascript:');
  });
});
