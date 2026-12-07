import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Card, type CardProps } from '@/design-system/molecules/Card';

const EXTERNAL_ICON = 'data-aha-icon="interface/general/link-external-01"';

// React hoists a preload <link> for the image ahead of the card; the card's root follows it.
const renderCard = (props: Partial<CardProps> = {}) =>
  renderToStaticMarkup(
    <Card
      title="Take a health assessment"
      description="Five minutes to know your numbers."
      // eslint-disable-next-line @next/next/no-img-element -- static markup test
      image={<img src="/card.jpg" alt="Friends laughing" />}
      {...props}
    />
  ).replace(/^<link rel="preload"[^>]*>/, '');

const attribute = (html: string, name: string) => new RegExp(`${name}="([^"]*)"`).exec(html)?.[1];

// The root's opening tag: Page Builder swaps style classes live on a `component` with data-class-change.
const rootTag = (html: string) => /^<[^>]*>/.exec(html)?.[0] ?? '';

const textOfId = (html: string, id: string | undefined) =>
  new RegExp(`id="${id}"[^>]*>([^<]*)<`).exec(html)?.[1];

describe('Card', () => {
  it('is one link named by its title and described by its body when it has a destination', () => {
    const html = renderCard({ link: { href: '/health-assessment' } });

    expect(html.startsWith('<a ')).toBe(true);
    expect(html).toContain('href="/health-assessment"');
    expect(textOfId(html, attribute(html, 'aria-labelledby'))).toBe('Take a health assessment');
    expect(textOfId(html, attribute(html, 'aria-describedby'))).toBe(
      'Five minutes to know your numbers.'
    );
    expect(html).toContain('alt="Friends laughing"');
  });

  it.each([
    ['a link', { link: { href: '/health-assessment' } }],
    ['a modal button', { link: { modalId: 'donate' } }],
    ['informational', {}],
  ] satisfies [string, Partial<CardProps>][])(
    'lets Page Builder swap its style classes live as %s',
    (_, props) => {
      const root = rootTag(renderCard(props));

      expect(root).toMatch(/class="([^"]* )?component /);
      expect(root).toContain('data-class-change');
    }
  );

  it('is not described by a body it does not have', () => {
    const html = renderCard({ link: { href: '/health-assessment' }, description: undefined });

    expect(html).not.toContain('aria-describedby');
  });

  it('opens a modal from a button that says it opens a dialog', () => {
    const html = renderCard({ link: { modalId: 'donate' } });

    expect(html.startsWith('<button ')).toBe(true);
    expect(html).toContain('aria-haspopup="dialog"');
  });

  it('is informational without a destination: not focusable, on its Card Fill Color', () => {
    const gray = renderCard();
    const white = renderCard({ colorway: 'white' });

    expect(gray.startsWith('<div ')).toBe(true);
    expect(gray).not.toMatch(/<(a|button)[\s>]/);
    expect(gray).toContain('bg-ahav2-surface-raised-subtle');
    expect(white).toContain('bg-ahav2-surface-raised-default');
    // The author's Card Fill Color class must win over the prop's surface in Page Builder.
    expect(gray).toContain('[&amp;.card-white-fill]:bg-ahav2-surface-raised-default');
  });

  it('marks External Link destinations with a decorative icon', () => {
    const external = renderCard({ link: { href: 'https://cpr.heart.org' }, isExternal: true });
    const internal = renderCard({ link: { href: '/cpr' } });

    expect(external).toMatch(new RegExp(`aria-hidden="true"[^>]*${EXTERNAL_ICON}`));
    expect(internal).not.toContain('data-aha-icon');
  });

  it('keeps the external marker without an image, and never shows it on an informational card', () => {
    const noImage = renderCard({
      image: undefined,
      link: { href: 'https://cpr.heart.org' },
      isExternal: true,
    });
    const informational = renderCard({ isExternal: true });

    expect(noImage).not.toContain('<img');
    expect(noImage).toContain(EXTERNAL_ICON);
    expect(informational).not.toContain('data-aha-icon');
  });

  it('passes the rendering id and author styles to the root', () => {
    const html = renderCard({ id: 'card-1', className: 'card-white-fill' });

    expect(html).toMatch(/^<div id="card-1" class="[^"]* card-white-fill"/);
  });
});
