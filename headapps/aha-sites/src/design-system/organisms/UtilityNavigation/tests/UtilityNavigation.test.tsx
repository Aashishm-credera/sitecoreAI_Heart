import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { UtilityNavigation } from '..';

describe('UtilityNavigation', () => {
  it('uses the authored landmark name, visible labels, and collapsed disclosures', () => {
    const html = renderToStaticMarkup(
      <UtilityNavigation
        label="Heart utility links"
        languageLabel="Choose language"
        siteLinks={{ label: 'American Heart Sites', items: [] }}
        secondaryLink={{ text: 'Learn CPR', href: '/cpr', target: '_blank', isCurrent: true }}
        languages={[{ id: 'en', label: 'English', href: '/en', lang: 'en', isCurrent: true }]}
        emergencyLink={{ text: 'Heart Attack & Stroke Symptoms', href: '/symptoms' }}
        socialProof="A supporter just donated"
      />
    );
    expect(html).toContain('<nav aria-label="Heart utility links"');
    expect(html.match(/aria-expanded="false"/g)).toHaveLength(2);
    const cpr = html.match(/<a[^>]*href="\/cpr"[^>]*>/)?.[0];
    expect(cpr).toContain('aria-current="page"');
    expect(cpr).toContain('target="_self"');
    const emergency = html.match(/<a[^>]*href="\/symptoms"[^>]*>/)?.[0];
    expect(emergency).toContain('secondary-button');
    expect(emergency).toContain('button-icon-right');
    expect(emergency).toContain('data-icon-name="interface/arrows/chevron-right"');
    expect(emergency).toContain('target="_self"');
    expect(html).toContain('A supporter just donated');
    expect(html).toMatch(/<p class="[^"]*">A supporter just donated<\/p>/);
    expect(html).not.toContain('truncate');
    for (const icon of html.match(/<span[^>]*data-aha-icon=[^>]*>/g) ?? []) {
      expect(icon).toContain('aria-hidden="true"');
    }
  });

  it('exposes modal actions as dialog buttons, even if an older target supplies hasPopup=true', () => {
    const html = renderToStaticMarkup(
      <UtilityNavigation
        label="Utility"
        languageLabel="Language"
        secondaryLink={{ text: 'Learn CPR', modalId: 'cpr', hasPopup: 'true' }}
        emergencyLink={{ text: 'Symptoms', modalId: 'symptoms' }}
      />
    );
    expect(html.match(/aria-haspopup="dialog"/g)).toHaveLength(2);
    expect(html).not.toContain('aria-expanded');
    expect(html).not.toContain('<a ');
    expect(html).toMatch(
      /<button[^>]*data-icon-name="interface\/arrows\/chevron-right"[^>]*class="[^"]*button-icon-right/
    );
  });
});
