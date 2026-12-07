import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  DomainDropdown,
  DomainDropdownList,
  type DomainDropdownItem,
} from '@/design-system/molecules/DomainDropdown';

const items: DomainDropdownItem[] = [
  {
    id: 'phd',
    title: 'Professional Heart Daily',
    description: 'For clinicians and researchers.',
    link: { href: 'https://www.professional.heart.org/en', target: '_blank' },
  },
  { id: 'donate', title: 'Donate', link: { modalId: 'donate' } },
];

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The text of the element with this id. */
const textOfId = (html: string, id: string) =>
  html.match(new RegExp(`id="${escape(id)}"[^>]*>([^<]*)<`))?.[1];

describe('DomainDropdownList', () => {
  const html = renderToStaticMarkup(<DomainDropdownList items={items} aria-labelledby="sites" />);
  const site = html.match(/<a [^>]*>/)?.[0] ?? '';
  const attribute = (name: string) => site.match(new RegExp(`${name}="([^"]*)"`))?.[1] ?? '';

  it('is a list named by the dropdown’s label', () => {
    expect(html).toMatch(/^<ul aria-labelledby="sites"/);
  });

  it('names each site by its title alone', () => {
    expect(textOfId(html, attribute('aria-labelledby'))).toBe('Professional Heart Daily');
  });

  it('reads the domain and the description as the site’s description', () => {
    const [domain, description] = attribute('aria-describedby').split(' ');
    expect(textOfId(html, domain)).toBe('professional.heart.org');
    expect(textOfId(html, description)).toBe('For clinicians and researchers.');
  });

  it('shows each site’s domain from its own URL, without www', () => {
    expect(html).toContain('>professional.heart.org</span>');
  });

  it('hides the external-link icon from assistive technology', () => {
    expect(html).toMatch(/professional\.heart\.org<\/span><[^>]*aria-hidden="true"/);
  });

  it('opens sites in a new tab without handing over the opener', () => {
    expect(html).toContain('target="_blank" rel="noopener noreferrer"');
  });

  it('opens the modal from a site set to launch one, with no domain to show', () => {
    expect(html).toMatch(/aria-haspopup="dialog"[^>]*><span[^>]*>Donate<\/span><\/button>/);
    expect(html).not.toMatch(/<button[^>]*aria-describedby/);
  });

  it('opens a site in the same tab unless its Link says otherwise', () => {
    const sameTab = renderToStaticMarkup(
      <DomainDropdownList
        items={[{ id: 'cpr', title: 'CPR', link: { href: 'https://cpr.heart.org' } }]}
      />
    );
    expect(sameTab).not.toContain('target=');
  });
});

describe('DomainDropdown', () => {
  const html = renderToStaticMarkup(
    <DomainDropdown id="sites" label="American Heart Sites" items={items} />
  );

  it('renders a collapsed trigger named by its label, and no panel until it opens', () => {
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('American Heart Sites');
    expect(html).not.toContain('Professional Heart Daily');
  });

  it('puts its id on its root, for anchor links', () => {
    expect(html).toMatch(/^<div id="sites"/);
  });

  it('renders nothing without a label to open it with', () => {
    expect(renderToStaticMarkup(<DomainDropdown label="" items={items} />)).toBe('');
  });
});
