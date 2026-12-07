import type { CSSProperties } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LayoutServicePageState } from '@sitecore-content-sdk/nextjs';
import { describe, expect, it, vi } from 'vitest';
import { Default, HeroCard } from '@/components/features/PageContent/Card/Card';
import type { CardFields, CardProps } from '@/components/features/PageContent/Card/card.props';

// NextImage reads the Sitecore context, which a static render does not have.
vi.mock('@sitecore-content-sdk/nextjs', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@sitecore-content-sdk/nextjs')>()),
  NextImage: ({ alt, style }: { alt?: string; style?: CSSProperties }) => (
    // eslint-disable-next-line @next/next/no-img-element -- stands in for NextImage
    <img alt={alt} style={style} />
  ),
}));

const createProps = (fields: Partial<CardFields> = {}): CardProps => ({
  rendering: { componentName: 'Card' },
  params: {},
  fields: {
    data: {
      datasource: {
        Title: { value: 'Know your numbers' },
        Link: { value: { href: '/numbers' } },
        Image: { value: { src: '/-/media/run.jpg', alt: '', width: 800, height: 600 } },
        ...fields,
      },
    },
  },
  page: {
    layout: {} as CardProps['page']['layout'],
    locale: 'en',
    mode: {
      name: LayoutServicePageState.Normal,
      designLibrary: { isVariantGeneration: false },
      isNormal: true,
      isPreview: false,
      isEditing: false,
      isDesignLibrary: false,
    },
  },
});

const objectPosition = (html: string) => /object-position:([^;"]*)/.exec(html)?.[1];

describe('Card rendering', () => {
  it.each([
    ['Default', Default],
    ['Hero Card', HeroCard],
  ])('crops the %s image around its focal point', (_, Variant) => {
    const html = renderToStaticMarkup(
      <Variant {...createProps({ FocalPointX: { value: '20' }, FocalPointY: { value: 75 } })} />
    );

    expect(objectPosition(html)).toBe('20% 75%');
  });

  it('centres the image when no focal point is set', () => {
    expect(objectPosition(renderToStaticMarkup(<Default {...createProps()} />))).toBe('50% 50%');
  });
});
