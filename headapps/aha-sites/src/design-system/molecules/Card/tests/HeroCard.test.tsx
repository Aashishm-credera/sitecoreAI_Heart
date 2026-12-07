import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HeroCard } from '@/design-system/molecules/Card';

describe('HeroCard', () => {
  it('lets Page Builder swap its style classes live', () => {
    const html = renderToStaticMarkup(
      <HeroCard title="Take a health assessment" image={null} link={{ href: '/assess' }} />
    );
    const root = /^<[^>]*>/.exec(html)?.[0] ?? '';

    expect(root.startsWith('<a ')).toBe(true);
    expect(root).toMatch(/class="([^"]* )?component /);
    expect(root).toContain('data-class-change');
  });
});
