import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LanguageSwitcher } from '..';

describe('LanguageSwitcher', () => {
  it('renders the decorative globe before the current language label', () => {
    const html = renderToStaticMarkup(
      <LanguageSwitcher
        label="Select language"
        languages={[{ id: 'es', label: 'Español', lang: 'es', href: '/es', isCurrent: true }]}
      />
    );
    expect(html).toContain('aria-expanded="false"');
    expect(html).toMatch(/aria-hidden="true" data-aha-icon="interface\/maps-travel\/globe-02"/);
    expect(html.indexOf('interface/maps-travel/globe-02')).toBeLessThan(
      html.indexOf('>Español</span>')
    );
    expect(html).toContain('lang="es"');
  });

  it('uses the authored label when no language is current', () => {
    const html = renderToStaticMarkup(
      <LanguageSwitcher
        label="Choose language"
        languages={[{ id: 'en', label: 'English', lang: 'en', href: '/en' }]}
      />
    );
    expect(html).toContain('Choose language');
  });

  it('omits an empty switcher', () => {
    expect(renderToStaticMarkup(<LanguageSwitcher label="Language" languages={[]} />)).toBe('');
  });
});
