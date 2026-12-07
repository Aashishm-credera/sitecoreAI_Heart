import { renderToStaticMarkup } from 'react-dom/server';
import { LayoutServicePageState, type ComponentRendering } from '@sitecore-content-sdk/nextjs';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next-intl', () => ({
  useTranslations: () => Object.assign((key: string) => key, { has: () => false }),
}));
// AppPlaceholder resolves components from the Sitecore context, which a static render does not
// have; the stub records which placeholder was drawn.
vi.mock('@sitecore-content-sdk/nextjs', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@sitecore-content-sdk/nextjs')>()),
  AppPlaceholder: ({ name }: { name: string }) => <div data-placeholder={name} />,
}));
import { Default } from '@/components/features/Navigation/UtilityNavigation/UtilityNavigation';
import type {
  UtilityNavigationFields,
  UtilityNavigationProps,
} from '@/components/features/Navigation/UtilityNavigation/utility-navigation.props';
import type { NavLinkField } from '@/design-system/organisms/NavLinkList';
import { DomainDropdownList } from '@/design-system/molecules/DomainDropdown';
import { NavLinkAnchor } from '@/design-system/organisms/NavLinkList/NavLinkAnchor';

// SXA's Partial Design template: Page Builder shows the bar only while its partial design is open.
const PARTIAL_DESIGN_TEMPLATE_ID = 'fd2059fd-6043-4dfe-8c04-e2437ce87634';

/** A General Link as Page Builder sends it, with the metadata that makes it editable. */
const editableLink = (fieldId: string, href: string, text: string): NavLinkField => ({
  value: { href, text },
  metadata: {
    datasource: { id: 'utility-nav', language: 'en', revision: '1', version: 1 },
    title: fieldId,
    fieldId,
    fieldType: 'General Link',
    rawValue: '',
  },
});

const DATASOURCE: UtilityNavigationFields = {
  DomainDropdownHeading: { jsonValue: { value: 'American Heart Sites' } },
  DomainDropdownDescription: { jsonValue: { value: 'These sites open in a new tab.' } },
  PrimaryLink: {
    jsonValue: { value: { href: '/symptoms', text: 'Heart Attack & Stroke Symptoms' } },
  },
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
        Description: { jsonValue: { value: 'For clinicians and researchers.' } },
      },
      // No link text: dropped from the published page.
      { id: 'no-text', Link: { jsonValue: { value: { href: 'https://no-text.heart.org' } } } },
    ],
  },
};

const createProps = ({
  datasource = DATASOURCE as UtilityNavigationFields | null,
  isEditing = false,
  placeholders = {} as ComponentRendering['placeholders'],
} = {}): UtilityNavigationProps => ({
  rendering: { componentName: 'UtilityNavigation', placeholders },
  params: { RenderingIdentifier: 'utility', styles: '', DynamicPlaceholderId: '1' },
  componentMap: new Map(),
  fields: datasource ? { data: { datasource } } : undefined,
  page: {
    layout: {
      sitecore: { context: {}, route: { name: 'Header', templateId: PARTIAL_DESIGN_TEMPLATE_ID } },
    } as UtilityNavigationProps['page']['layout'],
    locale: 'en',
    siteName: 'Heart',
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

const render = (props: UtilityNavigationProps) => renderToStaticMarkup(<Default {...props} />);

describe('Utility Navigation rendering', () => {
  it('publishes the links with text and a destination', () => {
    const html = render(createProps());
    expect(html).toContain('<nav id="utility" aria-label="Utility"');
    expect(html).toContain('American Heart Sites');
    expect(html).toMatch(/<a[^>]*href="\/cpr"[^>]*>.*?Learn CPR/);
    expect(html).toMatch(/<a[^>]*href="\/symptoms"[^>]*>Heart Attack &amp; Stroke Symptoms/);
    expect(html).not.toContain('chrometype');
  });

  it('publishes nothing without a datasource or a Primary Link', () => {
    expect(render(createProps({ datasource: null }))).toBe('');
    expect(render(createProps({ datasource: { ...DATASOURCE, PrimaryLink: null } }))).toBe('');
  });

  it('leaves out an incomplete Secondary Link on the published page', () => {
    const html = render(
      createProps({
        datasource: { ...DATASOURCE, SecondaryLink: { jsonValue: { value: { href: '/cpr' } } } },
      })
    );
    expect(html).not.toContain('href="/cpr"');
  });

  it('renders the Primary and Secondary Links as editable fields in Page Builder', () => {
    const html = render(
      createProps({
        isEditing: true,
        datasource: {
          ...DATASOURCE,
          PrimaryLink: { jsonValue: editableLink('primary', '/symptoms', 'Symptoms') },
          SecondaryLink: { jsonValue: editableLink('secondary', '/cpr', 'Learn CPR') },
        },
      })
    );
    expect(html).toContain('primary');
    expect(html).toContain('secondary');
    expect(html.match(/chrometype="field"/g)?.length).toBeGreaterThanOrEqual(2);
  });

  it('keeps empty links in Page Builder so authors can fill them in', () => {
    const html = render(
      createProps({
        isEditing: true,
        datasource: { ...DATASOURCE, PrimaryLink: null, SecondaryLink: null },
      })
    );
    expect(html).toContain('Add a Primary Link with text');
    // Visible link text only: the Primary Link's button repeats it in its aria-label. The third is
    // the Domain Dropdown Link without text, in the panel Page Builder keeps mounted.
    expect(html.match(/>\[Add link\]</g)).toHaveLength(3);
  });

  it('shows a hint in Page Builder without a datasource', () => {
    expect(render(createProps({ datasource: null, isEditing: true }))).toContain(
      'Missing Utility Navigation Datasource'
    );
  });

  it('keeps the Domain Dropdown panel in the rendering markup in Page Builder', () => {
    const html = render(
      createProps({
        isEditing: true,
        datasource: {
          ...DATASOURCE,
          children: {
            results: [
              {
                id: 'professional',
                Link: {
                  jsonValue: editableLink(
                    'domain',
                    'https://professional.heart.org',
                    'Professional Heart Daily'
                  ),
                },
              },
            ],
          },
        },
      })
    );
    // Not portalled: the panel's fields sit inside the rendering, where Page Builder edits them.
    expect(html).toContain('These sites open in a new tab.');
    expect(html).toMatch(/aria-expanded="false"[^>]*>.*?American Heart Sites/);
    expect(html).toContain('href="https://professional.heart.org"');
    expect(html).toContain('chrometype="field"');
  });

  it('publishes the Domain Dropdown panel only when it is opened', () => {
    expect(render(createProps())).not.toContain('These sites open in a new tab.');
  });

  it('draws both placeholders in Page Builder so authors can add components', () => {
    expect(placeholdersIn(render(createProps({ isEditing: true })))).toEqual([
      'utility-nav1-1',
      'utility-nav2-1',
    ]);
  });

  it('publishes only placeholders that hold components', () => {
    expect(placeholdersIn(render(createProps()))).toEqual([]);
    const html = render(
      createProps({ placeholders: { 'utility-nav2-{*}': [{ componentName: 'LanguageSwitcher' }] } })
    );
    expect(placeholdersIn(html)).toEqual(['utility-nav2-1']);
  });
});

describe('Domain Dropdown Links', () => {
  const site = {
    id: 'professional',
    title: 'Professional Heart Daily',
    description: 'For clinicians and researchers.',
    link: { href: 'https://professional.heart.org' },
  };

  it('publishes each site as one link', () => {
    const html = renderToStaticMarkup(<DomainDropdownList items={[site]} />);
    expect(html).toMatch(/<a[^>]*href="https:\/\/professional\.heart\.org"/);
    expect(html).toContain('professional.heart.org');
  });

  it('edits the site title link inline in Page Builder, inside a card that is not a link', () => {
    const html = renderToStaticMarkup(
      <DomainDropdownList
        isEditing
        items={[
          {
            ...site,
            title: (
              <NavLinkAnchor
                navLink={{
                  id: site.id,
                  text: site.title,
                  field: editableLink(
                    'domain',
                    'https://professional.heart.org',
                    'Professional Heart Daily'
                  ),
                }}
                isEditing
              />
            ),
          },
        ]}
      />
    );
    expect(html).toContain('chrometype="field"');
    expect(html).toContain('For clinicians and researchers.');
    // One anchor only: the title link, not a link wrapped around the whole card.
    expect(html.match(/<a /g)).toHaveLength(1);
  });
});

const placeholdersIn = (html: string) =>
  [...html.matchAll(/data-placeholder="([^"]+)"/g)].map(([, name]) => name);
