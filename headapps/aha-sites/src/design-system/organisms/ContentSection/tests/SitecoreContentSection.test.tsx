import { renderToStaticMarkup } from 'react-dom/server';
import type { Page } from '@sitecore-content-sdk/nextjs';
import { describe, expect, it, vi } from 'vitest';
import { Default } from '@/components/features/PageContent/ContentSection/ContentSection';
import type { ContentSectionFields } from '@/components/features/PageContent/ContentSection/content-section.props';

vi.mock('@sitecore-content-sdk/nextjs', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@sitecore-content-sdk/nextjs')>()),
  AppPlaceholder: () => null,
}));

const render = (fields: ContentSectionFields) =>
  renderToStaticMarkup(
    <Default
      fields={fields}
      params={{ DynamicPlaceholderId: '1' }}
      page={
        {
          mode: { isEditing: false },
          layout: { sitecore: { route: { placeholders: {} } } },
        } as unknown as Page
      }
      rendering={{ uid: 'section', componentName: 'ContentSection' }}
      componentMap={new Map()}
    />
  );

const section = (html: string) => html.match(/<section[^>]*>/)?.[0] ?? '';

describe('Sitecore Content Section', () => {
  it('names the section with its ARIA Label in place of the heading', () => {
    const html = render({
      Heading: { value: 'Overview' },
      AriaLabel: { value: ' Overview of heart failure ' },
    });

    expect(section(html)).toContain('aria-label="Overview of heart failure"');
    expect(section(html)).not.toContain('aria-labelledby');
  });

  it('falls back to the heading when the ARIA Label is blank', () => {
    const html = render({ Heading: { value: 'Overview' }, AriaLabel: { value: '  ' } });

    expect(section(html)).toContain('aria-labelledby="overview"');
    expect(section(html)).not.toContain('aria-label=');
  });
});
