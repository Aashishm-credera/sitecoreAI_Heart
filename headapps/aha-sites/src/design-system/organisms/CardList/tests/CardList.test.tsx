import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  CardList,
  type CardListCardUIProps,
  type CardListUIProps,
} from '@/design-system/organisms/CardList';

const cards = (count: number, extra: Partial<CardListCardUIProps> = {}): CardListCardUIProps[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `card-${index + 1}`,
    TitleField: { value: `Step ${index + 1}` },
    ...extra,
  }));

const renderCardList = (props: Partial<CardListUIProps> = {}) =>
  renderToStaticMarkup(
    <CardList variant="Default" cardDesign="Default" Cards={cards(3)} {...props} />
  );

const listTag = (html: string) => /<(ul|ol) [^>]*>/.exec(html)?.[0] ?? '';

describe('CardList', () => {
  it('numbers the Numbered Card List in content order, as an ordered list screen readers announce', () => {
    const html = renderCardList({
      variant: 'NumberedCardList',
      cardDesign: 'NumberedCard',
      Cards: cards(4),
    });

    expect(listTag(html)).toMatch(/^<ol [^>]*role="list"/);
    expect(
      [...html.matchAll(/<span class="[^"]*">(\d+)<\/span>/g)].map((match) => match[1])
    ).toEqual(['1', '2', '3', '4']);
    expect(html.indexOf('>1<')).toBeLessThan(html.indexOf('Step 1'));
  });

  it('keeps every other design an unordered list', () => {
    for (const cardDesign of ['Default', 'IconCard', 'HeroCard'] as const) {
      const html = renderCardList({ cardDesign, Cards: cards(3, { link: { href: '/step' } }) });
      expect(listTag(html)).toMatch(/^<ul [^>]*role="list"/);
    }
  });

  it.each([
    ['Default', 2, 'lg:grid-cols-2', 'md:grid-cols-2'],
    ['Default', 3, 'lg:grid-cols-3', 'md:grid-cols-2'],
    ['NumberedCard', 2, 'md:grid-cols-2 lg:grid-cols-2', 'lg:grid-cols-3'],
    ['NumberedCard', 5, 'md:grid-cols-2 lg:grid-cols-3', 'lg:grid-cols-2'],
    ['IconCard', 3, 'md:grid-cols-2 lg:grid-cols-3', 'lg:grid-cols-4'],
    ['HeroCard', 3, 'md:grid-cols-2 lg:grid-cols-3', 'lg:grid-cols-4'],
    ['HeroCard', 4, 'md:grid-cols-2 lg:grid-cols-4', 'lg:grid-cols-3'],
  ] as const)('lays out %s cards, %i of them, per the Figma rows', (design, count, has, hasNot) => {
    const list = listTag(
      renderCardList({ cardDesign: design, Cards: cards(count, { link: { href: '/step' } }) })
    );

    expect(list).toContain('grid-cols-1');
    expect(list).toContain(has);
    expect(list).not.toContain(hasNot);
  });

  it('shapes Hero cards as 3:4 portraits', () => {
    const hero = renderCardList({
      cardDesign: 'HeroCard',
      Cards: cards(3, { link: { href: '/a' } }),
    });

    expect(listTag(hero)).toContain('[--card-aspect-ratio:3/4]');
    expect(listTag(renderCardList())).not.toContain('--card-aspect-ratio');
  });

  it('carries the rendering id and author styles, and lets Page Builder swap them live', () => {
    const root =
      /^<[^>]*>/.exec(renderCardList({ id: 'steps', className: 'card-white-fill' }))?.[0] ?? '';

    expect(root.startsWith('<section ')).toBe(true);
    expect(root).toContain('id="steps"');
    expect(root).toMatch(/class="component [^"]*card-white-fill/);
    expect(root).toContain('data-class-change');
  });

  it('renders no list when it has no cards', () => {
    expect(renderCardList({ Cards: [] })).not.toMatch(/<(ul|ol)[\s>]/);
  });
});
