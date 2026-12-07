import { renderToStaticMarkup } from 'react-dom/server';
import Link from 'next/link';
import {
  SitecoreProviderReactContext,
  noopLoadImportMap,
  type ComponentMap,
  type ComponentRendering,
} from '@sitecore-content-sdk/nextjs';
import { describe, expect, it } from 'vitest';
import * as AhaContentBlock from '@/components/features/PageContent/AhaContentBlock/AhaContentBlock';
import * as BaseButton from '@/components/features/Navigation/BaseButton/BaseButton';
import { Default } from '@/components/features/Navigation/GlobalFooter/GlobalFooter';
import { FooterContactContent } from '../FooterContactContent';
import { fixturePage } from '../stories/footer.fixtures';

const details: ComponentRendering[] = ['National Center', 'Customer Service', 'Hours'].map(
  (label, index) => ({
    componentName: 'AhaContentBlock',
    uid: `detail-${index}`,
    fields: { Heading: { value: label }, Description: { value: `<p>Detail ${index}</p>` } },
  })
);
const actions: ComponentRendering[] = ['Contact us', 'Donate now'].map((text, index) => ({
  componentName: 'BaseButton',
  uid: `action-${index}`,
  params: { FieldNames: index === 0 ? 'Secondary' : 'Default' },
  fields: { Link: { value: { href: `/action-${index}`, text } } },
}));
const componentMap: ComponentMap = new Map<string, typeof AhaContentBlock | typeof BaseButton>([
  ['AhaContentBlock', AhaContentBlock],
  ['BaseButton', BaseButton],
]);

function renderContact(isEditing: boolean, children = [...details, ...actions]) {
  const page = {
    ...fixturePage,
    mode: { ...fixturePage.mode, isEditing, isDesignLibrary: isEditing },
  };
  const rendering = {
    componentName: 'GlobalFooter',
    uid: 'footer',
    placeholders: { 'footer-col1-{*}': children },
  };
  return renderToStaticMarkup(
    <SitecoreProviderReactContext.Provider
      value={{ page, componentMap, loadImportMap: noopLoadImportMap }}
    >
      <Default
        rendering={rendering}
        params={{ DynamicPlaceholderId: '1' }}
        page={page}
        componentMap={componentMap}
      />
    </SitecoreProviderReactContext.Provider>
  );
}

describe('Global Footer contact placeholder', () => {
  it.each([false, true])(
    'uses the shared responsive contact grouping without losing authored components (editing: %s)',
    (editing) => {
      const html = renderContact(editing);
      expect(html).toContain('grid grid-cols-2 gap-0 md:grid-cols-1');
      expect(html).toContain('gap-0 md:grid md:grid-cols-1 md:justify-items-start');
      expect(html).toContain('me-(--aha-space-24) md:me-0 md:mb-(--aha-space-24)');
      expect(html).toContain('mb-aha-spacing-gap-sm me-aha-spacing-gap-sm md:me-0');
      expect(html.match(/data-content-block="default"/g)).toHaveLength(3);
      expect(html).toContain('href="/action-0"');
      expect(html).toContain('href="/action-1"');
      const labels = ['National Center', 'Customer Service', 'Hours', 'Contact us', 'Donate now'];
      for (let index = 1; index < labels.length; index++) {
        expect(html.indexOf(labels[index - 1])).toBeLessThan(html.indexOf(labels[index]));
      }
      expect(html).not.toContain('sc-jss-editing-error');
    }
  );

  it('retains the placeholder and each rendering chrome in editing mode', () => {
    const html = renderContact(true);
    expect(html).toContain('id="footer-col1-{*}_footer"');
    for (const rendering of [...details, ...actions]) {
      expect(html).toContain(`id="${rendering.uid}"`);
    }
    const opens = html.match(/kind="open"/g)?.length;
    expect(opens).toBeGreaterThanOrEqual(6);
    expect(html.match(/kind="close"/g)).toHaveLength(opens ?? 0);
  });

  it.each([false, true])(
    'renders legacy Default contact entries as SimpleBlock without mutating CMS data (editing: %s)',
    (editing) => {
      const children = details.map((detail) => ({
        ...detail,
        params: { FieldNames: 'Default', RenderingIdentifier: detail.uid ?? '' },
      }));
      const html = renderContact(editing, children);
      expect(html.match(/data-content-block="default"/g)).toHaveLength(3);
      expect(html).not.toContain('data-media-content');
      expect(html).toContain('text-heading-xs');
      expect(html).not.toContain('lg:p-(--aha-space-64)');
      expect(children.every((child) => child.params.FieldNames === 'Default')).toBe(true);
    }
  );

  it('preserves explicitly selected banner variants in the contact slot', () => {
    const html = renderContact(false, [
      { ...details[0], params: { FieldNames: 'HeroImageBanner' } },
    ]);
    expect(html).toContain('data-content-block="HeroImageBanner"');
  });

  it('does not add Storybook navigation, legal copy or sample destinations to empty CMS slots', () => {
    const html = renderContact(false);
    expect(html).not.toMatch(
      /For Women|Explore Health Information|Copyright Policy|example-destination/
    );
    expect(html).not.toContain('bg-aha-surface-default-secondary');
  });

  it('keeps a single contact detail full width and preserves unfamiliar child renderings', () => {
    expect(renderContact(false, details.slice(0, 1))).not.toContain('grid grid-cols-2');
    const html = renderToStaticMarkup(
      <FooterContactContent
        items={[
          { id: 'detail', kind: 'detail', content: <p>Contact detail</p> },
          { id: 'other', kind: 'other', content: <p>Authored social rendering</p> },
          { id: 'action', kind: 'action', content: <Link href="/contact">Contact</Link> },
        ]}
      />
    );
    expect(html.indexOf('Contact detail')).toBeLessThan(html.indexOf('Authored social rendering'));
    expect(html.indexOf('Authored social rendering')).toBeLessThan(html.indexOf('href="/contact"'));
  });
});
