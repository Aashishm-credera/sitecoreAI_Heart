import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { NumberedCard, type NumberedCardProps } from '@/design-system/molecules/Card';

const renderNumberedCard = (props: Partial<NumberedCardProps> = {}) =>
  renderToStaticMarkup(
    <NumberedCard
      number={3}
      title="Eat a heart-healthy diet"
      description="Fill half your plate with vegetables."
      {...props}
    />
  );

const markerOf = (html: string) => /<span class="([^"]*)">(\d+)<\/span>/.exec(html);

describe('NumberedCard', () => {
  it('shows its number as text screen readers read, before the title, and is never interactive', () => {
    const html = renderNumberedCard();

    expect(markerOf(html)?.[2]).toBe('3');
    expect(html).not.toContain('aria-hidden');
    expect(html).not.toMatch(/<(a|button)[\s>]|tabindex/);
    expect(html.indexOf('>3<')).toBeLessThan(html.indexOf('Eat a heart-healthy diet'));
  });

  it('lets Page Builder swap its style classes live', () => {
    const root = /^<[^>]*>/.exec(renderNumberedCard())?.[0] ?? '';

    expect(root).toMatch(/class="component /);
    expect(root).toContain('data-class-change');
  });

  it('puts the number on the opposite surface to the card', () => {
    const gray = renderNumberedCard();
    const white = renderNumberedCard({ colorway: 'white' });

    expect(gray).toContain('bg-ahav2-surface-raised-subtle');
    expect(markerOf(gray)?.[1]).toContain('bg-ahav2-surface-canvas-default');
    expect(white).toContain('bg-ahav2-surface-raised-default');
    expect(markerOf(white)?.[1]).toContain('bg-ahav2-surface-canvas-subtle');
    // The Card Fill Color class, on the card or its list, decides both in Page Builder.
    expect(markerOf(gray)?.[1]).toContain('in-[.card-white-fill]:bg-ahav2-surface-canvas-subtle');
  });

  it('omits an empty body', () => {
    expect(renderNumberedCard({ description: undefined }).match(/<p /g)).toHaveLength(1);
  });
});
