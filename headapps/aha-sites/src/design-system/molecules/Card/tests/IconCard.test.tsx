import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { IconCard, type IconCardProps } from '@/design-system/molecules/Card';

const renderIconCard = (props: Partial<IconCardProps> = {}) =>
  renderToStaticMarkup(
    <IconCard
      title="Know your numbers"
      description="Blood pressure is the place to start."
      icon="pictoral/hand-heart"
      {...props}
    />
  );

describe('IconCard', () => {
  it('renders the title before the body and is never interactive', () => {
    const html = renderIconCard();

    expect(html.startsWith('<div ')).toBe(true);
    expect(html).not.toMatch(/<(a|button)[\s>]|tabindex/);
    expect(html.indexOf('Know your numbers')).toBeLessThan(
      html.indexOf('Blood pressure is the place to start.')
    );
  });

  it('lets Page Builder swap its style classes live', () => {
    const root = /^<[^>]*>/.exec(renderIconCard())?.[0] ?? '';

    expect(root).toMatch(/class="([^"]* )?component /);
    expect(root).toContain('data-class-change');
  });

  it('hides the pictorial icon from assistive technology', () => {
    expect(renderIconCard()).toMatch(/aria-hidden="true"[^>]*data-aha-icon="pictoral\/hand-heart"/);
  });

  it('renders no icon when the author picked none', () => {
    expect(renderIconCard({ icon: null })).not.toContain('data-aha-icon');
  });

  it('omits an empty body', () => {
    expect(renderIconCard({ description: undefined }).match(/<p /g)).toHaveLength(1);
  });

  it('takes its surface from the colorway and lets the author style override it', () => {
    const gray = renderIconCard();
    const white = renderIconCard({ colorway: 'white', id: 'card-2', className: 'extra' });

    expect(gray).toContain('bg-ahav2-surface-raised-subtle');
    expect(gray).toContain('[&amp;.card-white-fill]:bg-ahav2-surface-raised-default');
    expect(white).toContain('bg-ahav2-surface-raised-default');
    expect(white).toMatch(/^<div id="card-2" class="[^"]* extra"/);
  });
});
