import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { GlobalFooterBackendExample } from '../stories/GlobalFooterDocumentation';

describe('Global Footer backend example', () => {
  it('renders all six child datasources through the real SDK placeholder and component map', () => {
    const html = renderToStaticMarkup(<GlobalFooterBackendExample />);
    const footer = html.slice(html.indexOf('<footer>'));
    expect(footer).toContain('href="/contact"');
    expect(footer).toContain('Contact our team');
    expect(footer).toContain('href="/health"');
    expect(footer).toContain('Audience resources supplied by Sitecore.');
    expect(footer).toContain('Community resources supplied by Sitecore.');
    expect(footer).toContain('href="/privacy"');
    expect(footer).toContain('Copyright example supplied by Sitecore.');
    expect(footer.match(/data-content-block="default"/g)).toHaveLength(6);
    expect(html.indexOf('</main>')).toBeLessThan(html.indexOf('<footer>'));
    expect(footer).toContain('aria-label="Footer navigation"');
    expect(footer).not.toContain('sc-jss-editing-error');
  });
});
