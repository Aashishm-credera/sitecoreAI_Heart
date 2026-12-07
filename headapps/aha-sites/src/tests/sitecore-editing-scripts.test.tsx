import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import type { Page } from '@sitecore-content-sdk/nextjs';
import {
  EditingScripts,
  NextImage,
  SitecoreProviderReactContext,
  Text,
  noopLoadImportMap,
} from '@sitecore-content-sdk/nextjs';
import type { ReactNode } from 'react';
import { LayoutServicePageState } from '@sitecore-content-sdk/content/layout';
import type { ScriptProps } from 'next/script';
import SitecoreEditingScripts from '@/components/content-sdk/SitecoreEditingScripts';

const { state, loadScript } = vi.hoisted(() => ({
  state: { page: {} as Page },
  loadScript: vi.fn(),
}));

vi.mock('next/script', () => ({
  default: (props: ScriptProps) => {
    loadScript(props);
    return <span data-editor-script={props.src} />;
  },
}));

function renderCurrent(children: ReactNode = <SitecoreEditingScripts />) {
  return renderToStaticMarkup(
    <SitecoreProviderReactContext.Provider
      value={{ page: state.page, componentMap: new Map(), loadImportMap: noopLoadImportMap }}
    >
      {children}
    </SitecoreProviderReactContext.Provider>
  );
}

function render(mode: Partial<Page['mode']> = {}) {
  loadScript.mockClear();
  state.page = {
    locale: 'en',
    siteName: 'Heart',
    mode: {
      name: LayoutServicePageState.Edit,
      designLibrary: { isVariantGeneration: false },
      isNormal: false,
      isPreview: false,
      isDesignLibrary: false,
      isEditing: true,
      ...mode,
    },
    layout: {
      sitecore: {
        route: null,
        context: {
          clientScripts: ['https://editor.example/bootstrap.js', 'https://editor.example/pages.js'],
          clientData: { 'editor-data': { value: '</script><script>untrusted()</script>' } },
        },
      },
    },
  };
  return renderCurrent();
}

describe('Sitecore editing initialization', () => {
  it('loads editor scripts through Next.js in their authored order', () => {
    const html = render();
    expect(loadScript.mock.calls.map(([props]) => props.src)).toEqual(
      state.page.layout.sitecore.context.clientScripts
    );
    for (const [props] of loadScript.mock.calls) {
      expect(props.strategy).toBe('afterInteractive');
      expect(props.async).toBe(false);
    }
    // Data must already be in the DOM before the external scripts initialize.
    expect(html.indexOf('id="editor-data"')).toBeLessThan(html.indexOf('data-editor-script'));
    expect(html).not.toContain('<script src=');
  });

  it('retains the SDK editing marker and safely serializes editor data', () => {
    const html = render();
    expect(html).toContain('id="jss-hrz-editing"');
    expect(html).toContain('type="application/json"');
    expect(html).not.toContain('</script><script>untrusted()');
    expect(html).toContain('\\u003c/script>');
  });

  it.each([{ isNormal: true }, { isPreview: true }])('does not initialize in %s mode', (mode) => {
    expect(render(mode)).toBe('');
    expect(loadScript).not.toHaveBeenCalled();
  });

  it('preserves the SDK Design Library behavior', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-10T00:00:00Z'));
    try {
      const html = render({ isDesignLibrary: true });
      expect(html).toBe(renderCurrent(<EditingScripts />));
      expect(html).toContain('<script src=');
      expect(loadScript).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it('escapes attribute characters in data IDs and retains empty editor data', () => {
    render();
    state.page.layout.sitecore.context.clientData = { '\"><img src=x onerror=alert(1)>': {} };
    state.page.layout.sitecore.context.clientScripts = undefined;
    const html = renderCurrent();
    expect(html).not.toContain('<img');
    expect(html).toContain('id="&#34;&#62;&#60;img');
    expect(html).toContain('id="jss-hrz-editing"');
    expect(html).not.toContain('data-editor-script');
  });

  it.each(['Header partial design', 'Content page', 'Footer partial design'])(
    'retains editor data for %s',
    (name) => {
      render();
      state.page.layout.sitecore.route = { name, placeholders: {} };
      const oldHtml = renderCurrent(<EditingScripts />);
      const newHtml = renderCurrent();
      const dataBlocks = (html: string) =>
        [...html.matchAll(/<script\b[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/script>/g)].map(
          ([, id, value]) => [id, JSON.parse(value)]
        );
      // Compare decoded SDK data; JSON escaping may differ while values must stay identical.
      // Use safe data here because the original SDK does not escape closing script tags.
      state.page.layout.sitecore.context.clientData = {
        'editor-data': { route: name, items: [1, 2] },
      };
      expect(dataBlocks(renderCurrent())).toEqual(dataBlocks(renderCurrent(<EditingScripts />)));
      expect(oldHtml).toContain('id="jss-hrz-editing"');
      expect(newHtml).toContain('id="jss-hrz-editing"');
    }
  );

  it('updates editor data when navigating to another page without retaining old route data', () => {
    render();
    state.page.layout.sitecore.context.clientData = { 'editor-data': { route: 'first-page' } };
    expect(renderCurrent()).toContain('first-page');
    state.page.layout.sitecore.context.clientData = { 'editor-data': { route: 'next-page' } };
    const nextHtml = renderCurrent();
    expect(nextHtml).toContain('next-page');
    expect(nextHtml).not.toContain('first-page');
  });

  it('retains editable text and image markers alongside the editing bootstrap', () => {
    render();
    const html = renderCurrent(
      <>
        <SitecoreEditingScripts />
        <div className="editing-mode">
          <Text field={{ value: 'Editable title', metadata: { fieldId: 'title-field' } }} />
          <NextImage
            field={{
              value: { src: '/logo.png', width: 160, height: 80 },
              metadata: { fieldId: 'logo-field' },
            }}
          />
        </div>
      </>
    );
    expect(html).toContain('Editable title');
    expect(html).toContain('<img');
    expect(html).toContain('title-field');
    expect(html).toContain('logo-field');
    expect(html.match(/type="text\/sitecore"/g)).toHaveLength(4);
    expect(html).toContain('id="jss-hrz-editing"');
  });

  it('handles pages without optional editor scripts or data', () => {
    render();
    state.page.layout.sitecore.context = {};
    loadScript.mockClear();
    expect(renderCurrent()).toContain('id="jss-hrz-editing"');
    expect(loadScript).not.toHaveBeenCalled();
  });
});
