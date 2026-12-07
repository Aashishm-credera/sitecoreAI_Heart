import type { CSSProperties } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LayoutServicePageState } from '@sitecore-content-sdk/nextjs';
import { describe, expect, it, vi } from 'vitest';
import {
  Default,
  HeroCardList,
  NumberedCardList,
} from '@/components/features/PageContent/CardList/CardList';
import type {
  CardListFields,
  CardListItemFields,
  CardListProps,
} from '@/components/features/PageContent/CardList/card-list.props';

// NextImage reads the Sitecore context, which a static render does not have.
vi.mock('@sitecore-content-sdk/nextjs', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@sitecore-content-sdk/nextjs')>()),
  NextImage: ({ alt, style }: { alt?: string; style?: CSSProperties }) => (
    // eslint-disable-next-line @next/next/no-img-element -- stands in for NextImage
    <img alt={alt} style={style} />
  ),
}));

const item = (id: string, fields: Partial<CardListItemFields> = {}): CardListItemFields => ({
  id,
  Title: { value: `Card ${id}` },
  Description: { value: 'Body.' },
  ...fields,
});

const createProps = ({
  datasource = {
    Heading: { value: 'Small steps' },
    children: { results: [item('a'), item('b', { Title: { value: '' } }), item('c')] },
  } as CardListFields | null,
  isEditing = false,
} = {}): CardListProps => ({
  rendering: { componentName: 'CardList' },
  params: { RenderingIdentifier: 'steps', styles: 'card-white-fill ' },
  fields: datasource ? { data: { datasource } } : undefined,
  page: {
    layout: {} as CardListProps['page']['layout'],
    locale: 'en',
    mode: {
      name: isEditing ? LayoutServicePageState.Edit : LayoutServicePageState.Normal,
      designLibrary: { isVariantGeneration: false },
      isNormal: !isEditing,
      isPreview: false,
      isEditing,
      isDesignLibrary: false,
    },
  },
});

describe('Card List rendering', () => {
  it('numbers the published cards of the Numbered Card List, skipping a card without a title', () => {
    const html = renderToStaticMarkup(<NumberedCardList {...createProps()} />);

    expect(html).toMatch(/<ol [^>]*role="list"/);
    expect(html).toContain('Card a');
    expect(html).toContain('Card c');
    expect(html).not.toContain('Card b');
    expect(
      [...html.matchAll(/<span class="[^"]*">(\d+)<\/span>/g)].map((match) => match[1])
    ).toEqual(['1', '2']);
  });

  it('passes the rendering id and the Card Fill Color style to the list', () => {
    const root = /^<[^>]*>/.exec(renderToStaticMarkup(<Default {...createProps()} />))?.[0] ?? '';

    expect(root).toContain('id="steps"');
    expect(root).toMatch(/class="component [^"]*card-white-fill"/);
  });

  it("passes each card's image as the SDK image, with the media item's alt text", () => {
    const html = renderToStaticMarkup(
      <Default
        {...createProps({
          datasource: {
            children: {
              results: [
                item('a', {
                  Image: {
                    value: {
                      src: '/-/media/run.jpg',
                      alt: ' Two runners ',
                      width: 800,
                      height: 600,
                    },
                  },
                }),
                item('c'),
              ],
            },
          },
        })}
      />
    );

    expect(html.match(/<img /g)).toHaveLength(1);
    expect(html).toContain('alt="Two runners"');
  });

  it("crops each card's image around its focal point, centred when none is set", () => {
    const photo = { value: { src: '/-/media/run.jpg', alt: '', width: 800, height: 600 } };
    const html = renderToStaticMarkup(
      <Default
        {...createProps({
          datasource: {
            children: {
              results: [
                item('a', {
                  Image: photo,
                  FocalPointX: { value: 25 },
                  FocalPointY: { value: '80' },
                }),
                item('c', { Image: photo }),
              ],
            },
          },
        })}
      />
    );

    expect(html.match(/object-position:[^;"]*/g)).toEqual([
      'object-position:25% 80%',
      'object-position:50% 50%',
    ]);
  });

  it('drops a published Hero card without a destination', () => {
    const html = renderToStaticMarkup(
      <HeroCardList
        {...createProps({
          datasource: {
            children: {
              results: [item('a', { Link: { value: { href: '/a' } } }), item('b')],
            },
          },
        })}
      />
    );

    expect(html).toContain('Card a');
    expect(html).not.toContain('Card b');
  });

  it('renders nothing published without a datasource, and a hint in Page Builder', () => {
    expect(renderToStaticMarkup(<Default {...createProps({ datasource: null })} />)).toBe('');
    expect(
      renderToStaticMarkup(<Default {...createProps({ datasource: null, isEditing: true })} />)
    ).toContain('Missing Card List Datasource');
  });
});
