import { describe, expect, it } from 'vitest';
import {
  getLanguageDisplayName,
  toLanguageOptions,
  type LanguageOptionSource,
  type ToLanguageOptionsParams,
} from './language-options';

const option = (id: string, languageCode?: string, label?: string): LanguageOptionSource => ({
  id,
  languageCode: { value: languageCode },
  label: { value: label },
});

const ENGLISH = option('english', 'en', 'English');
const SPANISH = option('spanish', 'es');

const PARAMS: ToLanguageOptionsParams = {
  currentLanguage: 'en',
  defaultLanguage: 'en',
  supportedLanguages: ['en', 'es'],
  itemPath: '/heart-health',
};

describe('getLanguageDisplayName', () => {
  it('names a language in its own language, capitalised, or falls back to the code', () => {
    expect(getLanguageDisplayName('en')).toBe('English');
    expect(getLanguageDisplayName('es')).toBe('Español');
    expect(getLanguageDisplayName('not a tag')).toBe('not a tag');
  });
});

describe('toLanguageOptions', () => {
  it('uses the authored label, else the language name', () => {
    const [english, spanish] = toLanguageOptions(
      [option('english', 'en', ' Eng '), SPANISH],
      PARAMS
    );
    expect(english.label).toBe('Eng');
    expect(spanish.label).toBe('Español');
  });

  it('drops options without a code, with an unrouted language or repeating one, in authored order', () => {
    const languages = toLanguageOptions(
      [null, option('none'), SPANISH, option('french', 'fr'), option('again', 'ES'), ENGLISH],
      PARAMS
    );
    expect(languages.map((language) => language.id)).toEqual(['spanish', 'english']);
  });

  it('marks the current language', () => {
    const [english, spanish] = toLanguageOptions([ENGLISH, SPANISH], PARAMS);
    expect(english.isCurrent).toBe(true);
    expect(spanish.isCurrent).toBeUndefined();
  });

  it('follows the hreflang URL rule: no prefix for the default language', () => {
    const [english, spanish] = toLanguageOptions([ENGLISH, SPANISH], PARAMS);
    expect(english.href).toBe('/heart-health');
    expect(spanish.href).toBe('/es/heart-health');
  });

  it('links to the home page without a path', () => {
    const [english, spanish] = toLanguageOptions([ENGLISH, SPANISH], {
      ...PARAMS,
      itemPath: undefined,
    });
    expect(english.href).toBe('/');
    expect(spanish.href).toBe('/es');
  });

  it('enables every language while availability is unknown', () => {
    const languages = toLanguageOptions([ENGLISH, SPANISH], PARAMS);
    expect(languages.every((language) => !language.isDisabled)).toBe(true);
  });

  it("links to each version's own path, without a language Sitecore embedded", () => {
    const [, spanish] = toLanguageOptions([ENGLISH, SPANISH], {
      ...PARAMS,
      availability: { en: '/heart-health', es: '/es/salud-del-corazon' },
    });
    expect(spanish.href).toBe('/es/salud-del-corazon');
    expect(spanish.isDisabled).toBeUndefined();
  });

  it('disables a language the page has no version in, never the default or current one', () => {
    const [english, spanish] = toLanguageOptions([ENGLISH, SPANISH], {
      ...PARAMS,
      availability: {},
    });
    expect(english.isDisabled).toBeUndefined();
    expect(spanish.isDisabled).toBe(true);

    const [, currentSpanish] = toLanguageOptions([ENGLISH, SPANISH], {
      ...PARAMS,
      currentLanguage: 'es',
      availability: {},
    });
    expect(currentSpanish.isDisabled).toBeUndefined();
  });
});
