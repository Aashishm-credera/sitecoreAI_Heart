import { renderToStaticMarkup } from 'react-dom/server';
import type { ComponentRendering, Page } from '@sitecore-content-sdk/nextjs';
import { EmergencyBanner } from '@/design-system/organisms/EmergencyBanner';
import { describe, expect, it, vi } from 'vitest';
import { Default } from '@/components/features/Global/EmergencyBanner/EmergencyBanner';
import type {
  EmergencyBannerFields,
  EmergencyBannerProps,
} from '@/components/features/Global/EmergencyBanner/emergency-banner.props';

vi.mock('next-intl', () => ({
  useTranslations: () => Object.assign(() => 'Close notice', { has: () => true }),
}));

function props(datasource: EmergencyBannerFields = {}): EmergencyBannerProps {
  return {
    rendering: { componentName: 'EmergencyBanner' },
    params: { RenderingIdentifier: 'emergency', styles: 'custom-slot' },
    page: {
      siteName: 'Heart',
      mode: { isEditing: false, isDesignLibrary: false },
    } as Page,
    fields: { data: { datasource } },
  };
}

const datasource: EmergencyBannerFields = {
  MessageDetails: {
    targetItem: {
      Message: { jsonValue: { value: 'Emergency safety information' } },
      Link: {
        jsonValue: {
          value: {
            href: '/safety',
            text: '',
            target: '_blank',
            querystring: 'source=banner',
            anchor: 'prepare',
          },
        },
      },
      Icon: {
        jsonValue: {
          name: 'alert-triangle',
          fields: {},
          url: '/Icons/Interface/Alerts Feedback/alert-triangle',
        },
      },
    },
  },
  HideDismissButton: { jsonValue: { value: false } },
};

const render = (data = datasource) => renderToStaticMarkup(<Default {...props(data)} />);

describe('Sitecore Emergency Banner', () => {
  function pageWithBanners(
    sources = ['{notice}', 'NOTICE'],
    messageIds?: string[]
  ): EmergencyBannerProps[] {
    const banners = sources.map((dataSource, index) => ({
      ...props(datasource).rendering,
      uid: `banner-${index}`,
      dataSource,
      ...(messageIds && {
        fields: {
          data: {
            datasource: {
              ...datasource,
              MessageDetails: {
                targetItem: { ...datasource.MessageDetails!.targetItem, id: messageIds[index] },
              },
            },
          },
        },
      }),
    }));
    const page = {
      ...props().page,
      layout: {
        sitecore: {
          context: {},
          route: {
            name: 'Home',
            placeholders: {
              'headless-header': [
                { componentName: 'PartialDesign', placeholders: { content: banners } },
              ],
            },
          },
        },
      },
    } as Page;
    return banners.map((rendering) => ({
      ...props(datasource),
      ...(messageIds && { fields: rendering.fields as EmergencyBannerProps['fields'] }),
      rendering: rendering as ComponentRendering,
      page,
    }));
  }

  it('shows a repeated datasource only once across nested partial designs', () => {
    const html = renderToStaticMarkup(
      <>
        {pageWithBanners().map((banner) => (
          <Default key={banner.rendering.uid} {...banner} />
        ))}
      </>
    );
    expect(html.match(/<section /g)).toHaveLength(1);
    expect(html.match(/<button /g)).toHaveLength(1);
  });

  it('deduplicates separate datasources referencing the same emergency message', () => {
    const banners = pageWithBanners(['source-a', 'source-b'], ['{message}', 'MESSAGE']);
    expect(renderToStaticMarkup(<Default {...banners[0]} />)).toContain('<section ');
    expect(renderToStaticMarkup(<Default {...banners[1]} />)).toBe('');
  });

  it('preserves different notices and does not retain duplicate state across navigation', () => {
    const banners = pageWithBanners(['notice-a', 'notice-b']);
    for (const banner of [...banners, ...pageWithBanners().slice(0, 1)]) {
      expect(renderToStaticMarkup(<Default {...banner} />)).toContain('<section ');
    }
  });

  it('leaves each rendering available to authors in the Design Library', () => {
    const banners = pageWithBanners();
    banners[0].page.mode = { ...banners[0].page.mode, isEditing: true, isDesignLibrary: true };
    expect(renderToStaticMarkup(<Default {...banners[1]} />)).toContain('<section ');
  });

  it('uses the same link styling and icon placement as the Storybook banner', () => {
    const cmsHtml = render();
    const galleryHtml = renderToStaticMarkup(
      <EmergencyBanner
        enabled
        icon="interface/alerts-feedback/alert-triangle"
        message="Emergency safety information"
        action={{ kind: 'link', href: '/safety?source=banner#prepare' }}
        dismissText="Close notice"
        dismissAccessibleLabel="Close notice"
      />
    );
    const anchor = (html: string) => html.match(/<a\b[^>]*class="([^"]+)"[^>]*>/)?.[1];
    expect(anchor(cmsHtml)).toBeDefined();
    expect(anchor(cmsHtml)).toBe(anchor(galleryHtml));
    expect(cmsHtml).toContain('data-icon-name="interface/arrows/chevron-right"');
    expect(cmsHtml).toContain('pointer-events-none absolute top-1/2');
    const linkContent = cmsHtml.match(/<a\b[^>]*>([\s\S]*?)<\/a>/)?.[1];
    expect(linkContent).toContain('Emergency safety information');
    expect(linkContent).not.toContain('data-aha-icon=');
  });

  it('maps the backend reference to the existing warning UI and uses the message as link text', () => {
    const html = render();
    expect(html).toContain('Emergency safety information');
    expect(html).toContain('href="/safety?source=banner#prepare"');
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain('aria-label="Close notice"');
    expect(html).toContain('surface-brand-secondary');
    expect(html).toContain('id="emergency"');
    expect(html).toContain('custom-slot');
  });

  it('renders editable message and link metadata in the Header partial design', () => {
    const editableLink = {
      value: { href: '/safety', text: '', linktype: 'internal' },
      metadata: { fieldId: 'link-field', itemId: 'emergency-message' },
    };
    const editingProps = props({
      ...datasource,
      MessageDetails: {
        targetItem: {
          ...datasource.MessageDetails!.targetItem,
          Message: {
            jsonValue: {
              value: 'Editable emergency message',
              metadata: { fieldId: 'message-field', itemId: 'emergency-message' },
            },
          },
          Link: {
            jsonValue: editableLink,
          },
        },
      },
    });
    editingProps.page.mode.isEditing = true;
    editingProps.page.layout = {
      sitecore: {
        context: {},
        route: {
          name: 'Header',
          templateId: 'fd2059fd-6043-4dfe-8c04-e2437ce87634',
          placeholders: {},
        },
      },
    };
    const html = renderToStaticMarkup(<Default {...editingProps} />);
    expect(html).toContain('Editable emergency message');
    expect(html).toContain('message-field');
    expect(html).toContain('link-field');
    expect(html).toContain('<section ');
  });

  it.each([true, '1'])('hides the dismiss control when the checkbox is %s', (value) => {
    expect(render({ ...datasource, HideDismissButton: { jsonValue: { value } } })).not.toContain(
      '<button'
    );
  });

  it.each([false, '0', ''])('keeps the dismiss control when the checkbox is %s', (value) => {
    expect(render({ ...datasource, HideDismissButton: { jsonValue: { value } } })).toContain(
      '<button'
    );
  });

  it('renders a notice without an action when no link is authored', () => {
    const html = render({
      MessageDetails: { targetItem: { ...datasource.MessageDetails!.targetItem, Link: undefined } },
    });
    expect(html).toContain('Emergency safety information');
    expect(html).not.toContain('<a ');
  });

  it('resolves legacy Sitecore icon paths instead of hiding the banner', () => {
    const html = render({
      MessageDetails: {
        targetItem: {
          ...datasource.MessageDetails!.targetItem,
          Icon: { name: 'alert-triangle', fields: {}, url: '/Icons/Interface/alert-triangle' },
        },
      },
    });
    expect(html).toContain('Emergency safety information');
    expect(html).toContain('data-aha-icon="interface/alerts-feedback/alert-triangle"');
  });

  it.each([undefined, '/Icons/Unknown/icon'])(
    'keeps the notice visible with an unresolved icon (%s)',
    (url) => {
      const html = render({
        MessageDetails: {
          targetItem: {
            ...datasource.MessageDetails!.targetItem,
            Icon: url ? { name: 'icon', fields: {}, url } : undefined,
          },
        },
      });
      expect(html).toContain('Emergency safety information');
      expect(html).toContain('data-aha-icon="interface/alerts-feedback/alert-triangle"');
    }
  );

  it('also accepts a direct datasource with unwrapped fields', () => {
    const direct: EmergencyBannerFields = {
      MessageDetails: {
        targetItem: {
          Message: { value: 'Direct message' },
          Icon: {
            name: 'alert-triangle',
            fields: {},
            url: '/Icons/Interface/Alerts Feedback/alert-triangle',
          },
        },
      },
      HideDismissButton: { value: '1' },
    };
    const html = renderToStaticMarkup(<Default {...props()} fields={direct} />);
    expect(html).toContain('Direct message');
    expect(html).not.toContain('<button');
  });

  it('keeps the message readable without exposing an unsafe destination', () => {
    const html = render({
      MessageDetails: {
        targetItem: {
          ...datasource.MessageDetails!.targetItem,
          Link: { value: { href: 'javascript:alert(1)' } },
        },
      },
    });
    expect(html).toContain('Emergency safety information');
    expect(html).not.toContain('javascript:');
    expect(html).not.toContain('<a ');
  });

  it('omits missing datasources, missing references, and blank messages on published pages', () => {
    expect(render({})).toBe('');
    expect(render({ MessageDetails: { targetItem: null } })).toBe('');
    expect(render({ MessageDetails: { targetItem: { Message: { value: ' ' } } } })).toBe('');
    expect(renderToStaticMarkup(<Default {...props()} fields={undefined} />)).toBe('');
  });

  it('keeps Page Builder hints and hides the banner on pages using the partial design', () => {
    const editingProps = props();
    editingProps.page = {
      ...editingProps.page,
      mode: { ...editingProps.page.mode, isEditing: true, isDesignLibrary: true },
    };
    expect(renderToStaticMarkup(<Default {...editingProps} />)).toContain(
      'Missing Emergency Banner Datasource'
    );
    expect(
      renderToStaticMarkup(
        <Default {...editingProps} fields={{ MessageDetails: { targetItem: null } }} />
      )
    ).toContain('Select an Emergency Message');
    editingProps.page.mode.isDesignLibrary = false;
    editingProps.page.layout = { sitecore: { context: {}, route: null } };
    expect(
      renderToStaticMarkup(<Default {...editingProps} fields={props(datasource).fields} />)
    ).toBe('');
  });
});
