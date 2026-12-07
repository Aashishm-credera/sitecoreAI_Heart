import { renderToStaticMarkup } from 'react-dom/server';
import { LayoutServicePageState, type ComponentRendering } from '@sitecore-content-sdk/nextjs';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next-intl', () => ({
  useTranslations: () => Object.assign((key: string) => key, { has: () => false }),
}));
// AppPlaceholder resolves components from the Sitecore context, which a static render does not
// have.
vi.mock('@sitecore-content-sdk/nextjs', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@sitecore-content-sdk/nextjs')>()),
  AppPlaceholder: ({ name }: { name: string }) => <div data-placeholder={name} />,
}));
vi.mock('@/i18n/routing', () => ({ routing: { locales: ['en', 'es'], defaultLocale: 'en' } }));
import { Default } from '@/components/features/Navigation/GlobalNavigation/GlobalNavigation';
import type { GlobalNavigationProps } from '@/components/features/Navigation/GlobalNavigation/global-navigation.props';
import type { UtilityNavigationFields } from '@/components/foundation/utility-navigation/utility-navigation';

const UTILITY_NAVIGATION: UtilityNavigationFields = {
  DomainDropdownHeading: { jsonValue: { value: 'American Heart Sites' } },
  SecondaryLink: { jsonValue: { value: { href: '/cpr', text: 'Learn CPR' } } },
  children: {
    results: [
      {
        id: 'professional',
        Link: {
          jsonValue: {
            value: { href: 'https://professional.heart.org', text: 'Professional Heart Daily' },
          },
        },
      },
    ],
  },
};

const createProps = (headerRenderings: ComponentRendering[]): GlobalNavigationProps => ({
  rendering: { componentName: 'GlobalNavigation', placeholders: {} },
  params: { DynamicPlaceholderId: '1' },
  componentMap: new Map(),
  fields: { data: { datasource: {} } },
  page: {
    layout: {
      sitecore: {
        context: { language: 'en', itemPath: '/heart-health' },
        route: { name: 'Home', placeholders: { 'headless-header': headerRenderings } },
      },
    } as GlobalNavigationProps['page']['layout'],
    locale: 'en',
    siteName: 'Heart',
    mode: {
      name: LayoutServicePageState.Normal,
      designLibrary: { isVariantGeneration: false },
      isNormal: true,
      isPreview: false,
      isEditing: false,
      isDesignLibrary: false,
    },
  },
});

const utilityNavigation: ComponentRendering = {
  componentName: 'UtilityNavigation',
  fields: { data: { datasource: UTILITY_NAVIGATION } } as unknown as ComponentRendering['fields'],
};

const languageSwitcher: ComponentRendering = {
  componentName: 'LanguageSwitcher',
  fields: {
    data: {
      datasource: {
        children: {
          results: [
            { id: 'english', languageCode: { value: 'en' }, label: { value: 'English' } },
            { id: 'spanish', languageCode: { value: 'es' }, label: { value: 'Español' } },
          ],
        },
      },
    },
  } as unknown as ComponentRendering['fields'],
};

describe('Global Navigation rendering, compact drawer', () => {
  it("repeats the page's Utility Navigation sites and Secondary Link", () => {
    const html = renderToStaticMarkup(<Default {...createProps([utilityNavigation])} />);
    expect(html).toContain('American Heart Sites');
    expect(html).toContain('href="https://professional.heart.org"');
    expect(html).toMatch(/<a[^>]*href="\/cpr"[^>]*>.*?Learn CPR/);
  });

  it('leaves the utility items out when the page has no Utility Navigation', () => {
    const html = renderToStaticMarkup(<Default {...createProps([])} />);
    expect(html).not.toContain('American Heart Sites');
    expect(html).not.toContain('Learn CPR');
  });

  it("repeats the Language Switcher placed in the Utility Navigation's placeholder", () => {
    const html = renderToStaticMarkup(
      <Default
        {...createProps([
          { ...utilityNavigation, placeholders: { 'utility-nav2-1': [languageSwitcher] } },
        ])}
      />
    );
    expect(html).toContain('English');
    expect(html).toMatch(/<a[^>]*href="\/es\/heart-health"[^>]*>.*?Español/);
  });

  it('shows the Language Switcher even without the Utility Navigation links', () => {
    const html = renderToStaticMarkup(<Default {...createProps([languageSwitcher])} />);
    expect(html).toContain('Español');
    expect(html).not.toContain('Learn CPR');
  });

  it('leaves out the languages the page has no version in', () => {
    const englishOnly: ComponentRendering = {
      ...languageSwitcher,
      fields: {
        data: {
          ...(languageSwitcher.fields as { data: object }).data,
          page: { languages: [{ language: { name: 'en' }, url: { path: '/heart-health' } }] },
        },
      } as unknown as ComponentRendering['fields'],
    };
    const html = renderToStaticMarkup(<Default {...createProps([englishOnly])} />);
    expect(html).toContain('English');
    expect(html).not.toContain('Español');
  });
});
