import { describe, expect, it } from 'vitest';
import { buildLocalizedPagePath, buildLocalizedPageUrl } from './site-url';

describe('buildLocalizedPagePath', () => {
  it('prefixes every locale but the default', () => {
    expect(
      buildLocalizedPagePath({ path: '/heart-health', locale: 'en', defaultLocale: 'en' })
    ).toBe('/heart-health');
    expect(
      buildLocalizedPagePath({ path: '/heart-health', locale: 'es', defaultLocale: 'en' })
    ).toBe('/es/heart-health');
  });

  it('maps the home page to the locale root', () => {
    expect(buildLocalizedPagePath({ path: '/', locale: 'en', defaultLocale: 'en' })).toBe('/');
    expect(buildLocalizedPagePath({ path: '/', locale: 'es', defaultLocale: 'en' })).toBe('/es');
  });

  it('drops a language Sitecore embedded in the path, a query and a trailing slash', () => {
    expect(
      buildLocalizedPagePath({ path: '/es/heart-health/', locale: 'es', defaultLocale: 'en' })
    ).toBe('/es/heart-health');
    expect(buildLocalizedPagePath({ path: '/es', locale: 'es', defaultLocale: 'en' })).toBe('/es');
    expect(
      buildLocalizedPagePath({ path: 'heart-health?tab=1#top', locale: 'en', defaultLocale: 'en' })
    ).toBe('/heart-health');
  });
});

describe('buildLocalizedPageUrl', () => {
  it('is the localized path on the site origin', () => {
    expect(
      buildLocalizedPageUrl({
        baseUrl: 'https://www.heart.org/',
        path: '/es/heart-health',
        locale: 'es',
        defaultLocale: 'en',
      })
    ).toBe('https://www.heart.org/es/heart-health');
    expect(
      buildLocalizedPageUrl({
        baseUrl: 'https://www.heart.org',
        path: '/',
        locale: 'en',
        defaultLocale: 'en',
      })
    ).toBe('https://www.heart.org/');
  });
});
