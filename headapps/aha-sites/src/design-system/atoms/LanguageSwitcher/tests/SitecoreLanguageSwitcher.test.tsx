import { renderToStaticMarkup } from 'react-dom/server';
import { LayoutServicePageState } from '@sitecore-content-sdk/nextjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { LanguageSwitcherProps as AtomProps } from '..';

const mocks = vi.hoisted(() => ({
  dictionary: {} as Record<string, string>,
  LanguageSwitcher: vi.fn((_props: unknown) => null),
}));

vi.mock('next-intl', () => ({
  useTranslations: () =>
    Object.assign((key: string) => mocks.dictionary[key], {
      has: (key: string) => key in mocks.dictionary,
    }),
}));
vi.mock('@/i18n/routing', () => ({ routing: { locales: ['en', 'es'], defaultLocale: 'en' } }));
vi.mock('@/design-system/atoms/LanguageSwitcher', () => ({
  LanguageSwitcher: mocks.LanguageSwitcher,
}));

import { Default } from '@/components/features/Navigation/LanguageSwitcher/LanguageSwitcher';
import type {
  LanguageSwitcherFields,
  LanguageSwitcherPage,
  LanguageSwitcherProps,
} from '@/components/features/Navigation/LanguageSwitcher/language-switcher.props';

const DATASOURCE: LanguageSwitcherFields = {
  id: 'switcher',
  ariaLabel: { value: 'Choose a language' },
  children: {
    results: [
      { id: 'english', languageCode: { value: 'en' }, label: { value: 'English' } },
      { id: 'spanish', languageCode: { value: 'es' }, label: { value: '' } },
    ],
  },
};

const createProps = ({
  datasource = DATASOURCE as LanguageSwitcherFields | null,
  isEditing = false,
  page = undefined as LanguageSwitcherPage | undefined,
} = {}): LanguageSwitcherProps => ({
  rendering: { componentName: 'LanguageSwitcher' },
  params: { RenderingIdentifier: 'languages', styles: 'utility-language ' },
  fields: datasource ? { data: { datasource, page } } : undefined,
  page: {
    siteName: 'Heart',
    locale: 'en',
    layout: {
      sitecore: {
        context: { language: 'en', itemPath: '/heart-health' },
        route: { itemId: 'page-id', name: 'heart-health', placeholders: {} },
      },
    },
    mode: {
      name: isEditing ? LayoutServicePageState.Edit : LayoutServicePageState.Normal,
      designLibrary: { isVariantGeneration: false },
      isNormal: !isEditing,
      isPreview: false,
      isEditing,
      isDesignLibrary: false,
    },
  },
});

const render = (props: LanguageSwitcherProps) => renderToStaticMarkup(<Default {...props} />);

/** The props the design-system Language Switcher was last rendered with. */
const atomProps = (): AtomProps => mocks.LanguageSwitcher.mock.lastCall?.[0] as AtomProps;

beforeEach(() => {
  mocks.dictionary = { language: 'Language (dictionary)' };
  mocks.LanguageSwitcher.mockClear();
});

describe('Language Switcher rendering', () => {
  it('hints at a missing datasource in Page Builder and renders nothing when published', () => {
    expect(render(createProps({ datasource: null, isEditing: true }))).toContain(
      'Missing Language Switcher Datasource'
    );
    expect(render(createProps({ datasource: null }))).toBe('');
  });

  it('hints when no option has a supported language', () => {
    const datasource = { children: { results: [{ id: 'fr', languageCode: { value: 'fr' } }] } };
    expect(render(createProps({ datasource, isEditing: true }))).toContain(
      'Add Language Option items'
    );
    expect(render(createProps({ datasource }))).toBe('');
  });

  it('keeps the rendering identifier and styles on the root', () => {
    expect(render(createProps())).toBe('<div id="languages" class="utility-language"></div>');
  });

  it('names the dropdown with AriaLabel, else the dictionary phrase, else "Language"', () => {
    render(createProps());
    expect(atomProps().label).toBe('Choose a language');

    render(createProps({ datasource: { ...DATASOURCE, ariaLabel: { value: ' ' } } }));
    expect(atomProps().label).toBe('Language (dictionary)');

    mocks.dictionary = {};
    render(createProps({ datasource: { ...DATASOURCE, ariaLabel: null } }));
    expect(atomProps().label).toBe('Language');
  });

  it.each([false, true])(
    'links with the hreflang rule and keeps every language enabled (editing: %s)',
    (isEditing) => {
      render(createProps({ isEditing }));
      expect(atomProps().languages).toEqual([
        expect.objectContaining({ id: 'english', href: '/heart-health', isCurrent: true }),
        expect.objectContaining({ id: 'spanish', label: 'Español', href: '/es/heart-health' }),
      ]);
      expect(atomProps().languages.some((language) => language.isDisabled)).toBe(false);
    }
  );

  it('leaves out the languages the page has no version in', () => {
    render(
      createProps({
        page: { languages: [{ language: { name: 'en' }, url: { path: '/heart-health' } }] },
      })
    );
    expect(atomProps().languages.map((language) => language.id)).toEqual(['english']);
  });

  it("links to each version's own path", () => {
    render(
      createProps({
        page: {
          languages: [
            { language: { name: 'en' }, url: { path: '/heart-health' } },
            { language: { name: 'es' }, url: { path: '/salud-del-corazon' } },
          ],
        },
      })
    );
    expect(atomProps().languages).toEqual([
      expect.objectContaining({ id: 'english', href: '/heart-health' }),
      expect.objectContaining({ id: 'spanish', href: '/es/salud-del-corazon' }),
    ]);
  });
});
