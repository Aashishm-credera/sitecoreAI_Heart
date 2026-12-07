import { describe, expect, it, vi } from 'vitest';

vi.mock('@/i18n/routing', () => ({ routing: { locales: ['en', 'es'], defaultLocale: 'en' } }));

import { getPageLanguageAvailability } from './language-switcher';

describe('getPageLanguageAvailability', () => {
  it("maps each version's language to its path", () => {
    expect(
      getPageLanguageAvailability({
        languages: [
          { language: { name: 'en' }, url: { path: '/heart-health' } },
          { language: { name: 'ES' }, url: { path: '/salud' } },
          { language: { name: '' } },
          null,
        ],
      })
    ).toEqual({ en: '/heart-health', es: '/salud' });
  });

  it('is unknown when the query did not return the page', () => {
    expect(getPageLanguageAvailability(undefined)).toBeUndefined();
    expect(getPageLanguageAvailability({})).toBeUndefined();
  });
});
