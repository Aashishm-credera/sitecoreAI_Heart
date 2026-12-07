import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HeroCard } from '@/design-system/molecules/Card';
import {
  GlobalNavigation,
  GlobalNavigationColumn,
  GlobalNavigationMegaMenu,
  GlobalNavigationUtility,
} from '@/design-system/organisms/GlobalNavigation';
import { PageLinkList } from '@/design-system/organisms/PageLinkList';

function renderNavigation() {
  return renderToStaticMarkup(
    <GlobalNavigation
      label="Main"
      logo={{ href: '/', label: 'American Heart Association home' }}
      labels={{
        openMenu: 'Open main menu',
        viewAll: 'See everything',
        language: 'Language',
        newTab: 'new tab',
      }}
      currentPath="/heart-failure/"
      topRight={<button type="button">Donate</button>}
      utility={
        <GlobalNavigationUtility
          siteLinks={{
            label: 'American Heart Sites',
            items: [
              {
                id: 'phd',
                title: 'Professional Heart Daily',
                link: { href: 'https://www.professional.heart.org/en', target: '_blank' },
              },
            ],
          }}
          languages={[
            { id: 'en', label: 'English', href: '/en', lang: 'en', isCurrent: true },
            { id: 'es', label: 'Español', href: '/es', lang: 'es' },
          ]}
        />
      }
    >
      <GlobalNavigationMegaMenu
        id="health"
        menuLinkTitle="Explore Health Information"
        menuCta={{ text: 'Explore Health Information', href: '/health-topics' }}
      >
        <GlobalNavigationColumn>
          <PageLinkList
            variant="GlobalNavLinks"
            id="conditions"
            heading="Conditions"
            pageLinks={[{ id: 'hf', title: 'Heart Failure', link: { href: '/heart-failure' } }]}
            viewAllLink={{ href: '/conditions' }}
          />
          <PageLinkList
            variant="GlobalNavLinks"
            id="more"
            pageLinks={[{ id: 'news', title: 'News', link: { href: '/news' } }]}
          />
        </GlobalNavigationColumn>
        <GlobalNavigationColumn>
          <HeroCard
            title="Take a health assessment"
            link={{ href: '/assessment' }}
            // eslint-disable-next-line @next/next/no-img-element -- test markup only
            image={<img src="/photo.jpg" alt="A man listening to music in a park" />}
          />
        </GlobalNavigationColumn>
        <GlobalNavigationColumn>
          <PageLinkList
            variant="GlobalNavIconLinks"
            pageLinks={[
              {
                id: 'donation',
                title: 'Make a donation',
                // eslint-disable-next-line @next/next/no-img-element -- test markup only
                image: <img src="/icons/giving-heart.svg" alt="" />,
                link: { modalId: 'donation-checkout' },
              },
            ]}
          />
          <PageLinkList
            variant="GlobalNavExtLinks"
            pageLinks={[
              {
                id: 'phd',
                title: 'Professional Heart Daily',
                link: { href: 'https://professional.heart.org', target: '_blank' },
              },
            ]}
          />
        </GlobalNavigationColumn>
      </GlobalNavigationMegaMenu>
    </GlobalNavigation>
  );
}

describe('GlobalNavigation', () => {
  const html = renderNavigation();

  it('is a navigation landmark named apart from the utility navigation', () => {
    expect(html).toContain('<nav aria-label="Main"');
  });

  it('renders the Menu Link Title as a collapsed disclosure that controls its mega menu', () => {
    const trigger = html.match(/<button[^>]*data-nav-trigger="menu:health"[^>]*>/)?.[0] ?? '';
    const panelId = trigger.match(/aria-controls="([^"]+)"/)?.[1];

    expect(trigger).toContain('aria-expanded="false"');
    expect(panelId).toBeTruthy();
    expect(html).toContain(`id="${panelId}"`);
  });

  it('labels the compact menu button and the logo from Accessibility Fields', () => {
    expect(html).toMatch(
      /<button[^>]*data-nav-toggle=""[^>]*aria-expanded="false"[^>]*aria-label="Open main menu"/
    );
    expect(html).toContain('aria-label="American Heart Association home"');
  });

  it('renders the nav-top-right placeholder once, so its renderings are not duplicated', () => {
    expect(html.match(/>Donate</g)).toHaveLength(1);
  });

  it('keeps the Page Link List heading as text, out of the tab order', () => {
    expect(html).not.toMatch(/<a[^>]*>\s*<span[^>]*>Conditions<\/span>/);
    expect(html).toMatch(/<p[^>]*><span[^>]*>Conditions<\/span><\/p>/);
  });

  it('takes the View All text from the dictionary and ties it to its heading', () => {
    const viewAll = html.match(/<a[^>]*href="\/conditions"[^>]*>/)?.[0];
    const headingId = html.match(/<p id="([^"]+)"[^>]*><span[^>]*>Conditions/)?.[1];

    expect(html).toContain('See everything');
    expect(viewAll).toContain(`aria-describedby="${headingId}"`);
  });

  it('puts the links of a list without a heading straight into the level 2 view', () => {
    expect(html).toMatch(/<a[^>]*href="\/news"/);
    expect(html).not.toContain('data-nav-trigger="list:more"');
  });

  it('opens modals from a button that announces its popup', () => {
    expect(html).toMatch(/<button[^>]*aria-haspopup="dialog"[^>]*>.*Make a donation/);
  });

  it('opens external links in a new tab without handing over the opener', () => {
    const link = html.match(/<a[^>]*href="https:\/\/professional.heart.org"[^>]*>/)?.[0];

    expect(link).toContain('target="_blank"');
    expect(link).toContain('rel="noopener noreferrer"');
  });

  it('keeps the Card image alt text and hides decorative icons', () => {
    const icons = html.match(/<span[^>]*data-aha-icon="[^"]+"[^>]*>/g) ?? [];

    expect(html).toContain('alt="A man listening to music in a park"');
    expect(html).toMatch(/<span aria-hidden="true"[^>]*><img src="\/icons\/giving-heart.svg"/);
    expect(icons.length).toBeGreaterThan(0);
    for (const icon of icons) expect(icon).toContain('aria-hidden="true"');
  });

  it('shows a site link’s domain from its own URL', () => {
    expect(html).toContain('professional.heart.org</span>');
  });

  it('marks the current language and the language of each option', () => {
    expect(html).toMatch(/<a[^>]*hrefLang="es"[^>]*lang="es"/i);
    expect(html).toMatch(/<a[^>]*aria-current="true"[^>]*>.*English/);
  });

  it('marks the link to the current page, ignoring a trailing slash', () => {
    const current = html.match(/<a[^>]*aria-current="page"[^>]*>/g) ?? [];
    expect(current).toHaveLength(1);
    expect(current[0]).toContain('href="/heart-failure"');
  });

  it('tells screen readers a link opens a new tab, in the dictionary phrase', () => {
    expect(html).toMatch(/target="_blank"[^>]*>.*?<span class="sr-only"> \(new tab\)<\/span><\/a>/);
  });
});
