import { renderToStaticMarkup } from 'react-dom/server';
import type { ComponentRendering, Page } from '@sitecore-content-sdk/nextjs';
import { describe, expect, it, vi } from 'vitest';
import { Default } from '@/components/features/Navigation/InPageSidebarNavigation/InPageSidebarNavigation';

vi.mock('next-intl', () => ({
  useTranslations: () => Object.assign(() => 'In this guide', { has: () => true }),
}));

vi.mock('@sitecore-content-sdk/nextjs', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@sitecore-content-sdk/nextjs')>()),
  AppPlaceholder: () => null,
}));

const section = (uid: string, heading: string, ariaLabel?: string): ComponentRendering => ({
  uid,
  componentName: 'ContentSection',
  fields: {
    Heading: { value: heading },
    SubText: { value: '' },
    AriaLabel: { value: ariaLabel ?? '' },
  },
});

const render = (sections: ComponentRendering[]) =>
  renderToStaticMarkup(
    <Default
      params={{ DynamicPlaceholderId: '1' }}
      page={{ siteName: 'Heart', mode: { isEditing: false } } as Page}
      rendering={{
        uid: 'sidebar',
        componentName: 'InPageSidebarNavigation',
        placeholders: { 'in-page-sidebar-navigation-{*}': sections },
      }}
      componentMap={new Map()}
    />
  );

describe('Sitecore In-Page Sidebar Navigation', () => {
  it("names each link with its Content Section's ARIA Label", () => {
    const html = render([
      section('a', 'Overview', 'Overview of heart failure'),
      section('b', 'Testing &amp; Diagnosis'),
    ]);

    expect(html).toContain('href="#overview" aria-label="Overview of heart failure"');
    expect(html).toMatch(/href="#testing-diagnosis"(?! aria-label)/);
  });

  it('reads the ARIA Label in place of the heading on the collapsed toggle', () => {
    const html = render([section('a', 'Overview', 'Overview of heart failure')]);
    const toggle = html.match(/<button[^>]*aria-controls[\s\S]*?<\/button>/)?.[0] ?? '';

    expect(toggle).toContain('<span class="sr-only">Overview of heart failure</span>');
    expect(toggle).toMatch(/<span aria-hidden="true"><span>Overview<\/span><\/span>/);
  });

  it('ignores a blank ARIA Label', () => {
    const html = render([section('a', 'Overview', '   ')]);

    expect(html).not.toContain('aria-label=');
    expect(html).not.toContain('sr-only">  ');
  });
});
