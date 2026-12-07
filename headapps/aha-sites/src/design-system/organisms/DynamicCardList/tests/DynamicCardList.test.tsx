import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { DynamicCardList } from '../DynamicCardList';
import { activateDynamicCard } from '../dynamic-card-action';
import type { DynamicCardListProps, DynamicCardSource } from '../dynamic-card-list.props';
import {
  getDynamicCardAction,
  getDynamicCardLabel,
  getDynamicCardPresentation,
  hasExternalLabelArrow,
} from '../dynamic-card-presentation';
import {
  dynamicCardFixtures,
  externalNewsFixture,
  PublishedSitecore,
  repeatedCards,
} from '../stories/fixtures';

const renderList = (props: Partial<DynamicCardListProps> = {}) =>
  renderToStaticMarkup(
    <PublishedSitecore>
      <DynamicCardList Cards={dynamicCardFixtures} {...props} />
    </PublishedSitecore>
  );

describe('Dynamic Card List presentation selection', () => {
  it.each(['Tool', 'Research', 'Infographic', 'Statistics', 'Resource'])(
    'selects version 1 for %s',
    (contentType) => {
      expect(getDynamicCardPresentation({ type: 'page', contentType })).toBe(1);
    }
  );
  it.each(['Article', 'Story', 'American Heart News'])(
    'selects version 2 for %s',
    (contentType) => {
      expect(getDynamicCardPresentation({ type: 'page', contentType })).toBe(2);
    }
  );
  it.each([
    [{ type: 'External News' }, 2],
    [{ type: 'page', contentType: 'Health Guide' }, 3],
    [{ type: 'Events' }, 4],
    [{ type: 'Video Stream' }, 5],
    [{ type: 'Podcast' }, 6],
  ] satisfies [DynamicCardSource, number][])(
    'selects the verified source %o',
    (source, version) => {
      expect(getDynamicCardPresentation(source)).toBe(version);
    }
  );
  it.each([undefined, null, '', 'Unknown', 'toString', 'Podcast', 'Video', 'Event'])(
    'does not guess a presentation for %s',
    (contentType) => {
      expect(getDynamicCardPresentation({ type: 'page', contentType })).toBeNull();
    }
  );
  it('handles a missing source and preserves an external news content-type label', () => {
    expect(getDynamicCardPresentation(null)).toBeNull();
    expect(getDynamicCardPresentation(undefined)).toBeNull();
    expect(getDynamicCardLabel(externalNewsFixture)).toBe('American Heart News');
  });
});

describe('Dynamic Card List rendered semantics', () => {
  it('renders six native buttons named only by their title, in content order', () => {
    const html = renderList();
    const buttons = [...html.matchAll(/<button\b[^>]*>.*?<\/button>/g)].map((match) => match[0]);
    expect(buttons).toHaveLength(6);
    expect(html).not.toContain('<a ');
    buttons.forEach((button, index) => {
      expect(button).toContain(`data-presentation="${index + 1}"`);
      expect(button).toContain('type="button"');
      const id = /aria-labelledby="([^"]+)"/.exec(button)?.[1];
      expect(button).toContain(`id="${id}"`);
      expect(button).toContain(dynamicCardFixtures[index].TitleField.value);
      expect(button).not.toContain('tabindex=');
    });
    expect(html).toMatch(/<ul role="list"/);
  });
  it('shows only metadata belonging to the selected presentation, without stray separators', () => {
    const html = renderList();
    for (const text of [
      '5 min read',
      'Updated December 2, 2026',
      '10:00 AM ET',
      'Dallas, Texas',
      '4 min',
      '25 min',
    ])
      expect(html).toContain(text);
    expect(
      renderList({
        Cards: [{ ...dynamicCardFixtures[0], DurationField: { value: 'SHOULD NOT RENDER' } }],
      })
    ).not.toContain('SHOULD NOT RENDER');
    const missingDate = renderList({
      Cards: [{ ...dynamicCardFixtures[1], PublicationDateField: null }],
    });
    expect(missingDate).toContain('5 min read');
    expect(missingDate).not.toContain(' · ');
  });
  it('describes an external domain with its supplied field and unique local IDs', () => {
    const html = renderList({
      Cards: [
        { ...externalNewsFixture, id: 'a' },
        { ...externalNewsFixture, id: 'b' },
      ],
    });
    const descriptions = [...html.matchAll(/aria-describedby="([^"]+)"/g)].map((match) =>
      match[1].split(' ')
    );
    descriptions.flat().forEach((id) => expect(html).toContain(`id="${id}"`));
    const ids = descriptions.map((references) => references.at(-1));
    expect(new Set(ids).size).toBe(2);
    ids.forEach((id) =>
      expect(html).toContain(`id="${id}" class="sr-only">Opens external domain</span>`)
    );
    expect(renderList({ Cards: [dynamicCardFixtures[0]] })).not.toContain('Opens external domain');
  });
  it('announces dialog configurations without inventing expanded/controls state', () => {
    const html = renderList({
      Cards: [
        { ...externalNewsFixture, action: { modalId: 'external-overlay' } },
        dynamicCardFixtures[4],
      ],
    });
    expect(html.match(/aria-haspopup="dialog"/g)).toHaveLength(2);
    expect(html).not.toMatch(/aria-(expanded|controls)=/);
  });
  it('limits decorative external arrows to the specified source cases and hides the play glyph', () => {
    expect(dynamicCardFixtures.map((card) => hasExternalLabelArrow(card.source))).toEqual([
      false,
      false,
      false,
      true,
      false,
      true,
    ]);
    expect(hasExternalLabelArrow(externalNewsFixture.source)).toBe(true);
    const html = renderList({ Cards: [externalNewsFixture] });
    expect(html.match(/data-aha-icon="interface\/general\/link-external-01"/g)).toHaveLength(1);
    expect(html).toMatch(
      /aria-hidden="true"[^>]*data-aha-icon="interface\/general\/link-external-01"/
    );
    expect(renderList({ Cards: [dynamicCardFixtures[4]] })).toMatch(
      /aria-hidden="true"[^>]*data-aha-icon="interface\/media-devices\/play"/
    );
  });
  it('preserves the caller image semantics, including empty decorative alt', () => {
    expect(renderList({ Cards: [dynamicCardFixtures[0]] })).toMatch(/<img [^>]*alt=""/);
    // eslint-disable-next-line @next/next/no-img-element -- tests the same image slot used by the existing Card
    const image = <img src="/photo.jpg" alt="A family walking together" />;
    expect(renderList({ Cards: [{ ...dynamicCardFixtures[0], image }] })).toContain(
      'alt="A family walking together"'
    );
  });
  it('omits missing/unknown items and empty published lists, with an editor hint', () => {
    expect(renderList({ Cards: null })).toBe('');
    expect(renderList({ Cards: [null, { ...dynamicCardFixtures[0], source: null }] })).toBe('');
    expect(renderList({ Cards: [{ ...dynamicCardFixtures[0], TitleField: { value: ' ' } }] })).toBe(
      ''
    );
    expect(renderList({ Cards: [], isPageEditing: true })).toContain(
      'provide a source type and title'
    );
  });
  it('keeps content with an invalid action readable, with its native control disabled', () => {
    const html = renderList({
      Cards: [{ ...dynamicCardFixtures[0], action: { href: 'javascript:alert(1)' } }],
    });
    expect(html).toContain('disabled=""');
    expect(html).toContain(dynamicCardFixtures[0].TitleField.value);
    expect(html).not.toContain('javascript:');
  });
  it('preserves rendering styling hooks', () => {
    const html = renderList({ id: 'resources', className: 'author-style' });
    expect(html).toContain('id="resources"');
    expect(html).toContain('author-style');
    expect(html).toContain('data-class-change="true"');
  });
});

describe('Dynamic Card List layouts and navigation', () => {
  it.each([
    [{ style: 'content', columns: 3 }, 'lg:grid-cols-3'],
    [{ style: 'content', columns: 4 }, 'lg:grid-cols-4'],
    [{ style: 'event-finder-news-listing' }, 'md:grid-cols-2 lg:grid-cols-4'],
    [{ style: 'horizontal', columns: 2 }, 'lg:grid-cols-2'],
  ] satisfies [NonNullable<DynamicCardListProps['layout']>, string][])(
    'uses breakpoint rows for %o',
    (layout, expected) => {
      const grid = /<ul[^>]*>/.exec(renderList({ Cards: repeatedCards(4), layout }))?.[0];
      expect(grid).toContain('grid-cols-1');
      expect(grid).toContain(expected);
    }
  );
  it('uses compact right-side media and an outside label only for small listing cards', () => {
    const html = renderList({
      layout: { style: 'event-finder-news-listing' },
      Cards: [dynamicCardFixtures[1]],
    });
    expect(html).toContain('size-(--ahav2-scale-80)');
    expect(html).toContain('md:aspect-ahav2-4-3');
    expect(html).toContain('md:row-start-2');
    expect(html).toContain('md:hidden');
    expect(renderList({ Cards: [dynamicCardFixtures[1]] })).not.toContain(
      'size-(--ahav2-scale-80)'
    );
  });
  it('wraps all text and uses shared keyboard-focus, hover and press effects', () => {
    const html = renderList();
    expect(html).toContain('wrap-anywhere whitespace-normal');
    expect(html).not.toMatch(/truncate|line-clamp|text-ellipsis|whitespace-nowrap/);
    expect(html).toContain('focus-visible:shadow-ahav2-card-focus');
    expect(html).toContain('enabled:hover:shadow-ahav2-card-hover');
    expect(html).toContain('enabled:active:shadow-ahav2-card-inner');
  });
  it('validates destinations and preserves fragments/new-tab configuration', () => {
    const card = dynamicCardFixtures[0];
    for (const href of ['javascript:alert(1)', 'data:text/html,test', ''])
      expect(getDynamicCardAction({ ...card, action: { href } })).toBeUndefined();
    expect(getDynamicCardAction(externalNewsFixture)).toEqual(externalNewsFixture.action);
    expect(
      getDynamicCardAction({ ...card, action: { href: '/page#section', target: '_top' } })
    ).toBeUndefined();
  });
  it('opens configured navigation in the same or a new tab', () => {
    const browser = { location: { assign: vi.fn() }, open: vi.fn(), dispatchEvent: vi.fn() };
    activateDynamicCard({ href: '/page#section' }, browser);
    expect(browser.location.assign).toHaveBeenCalledWith('/page#section');
    activateDynamicCard({ href: 'https://example.org/#section', target: '_blank' }, browser);
    expect(browser.open).toHaveBeenCalledWith(
      'https://example.org/#section',
      '_blank',
      'noopener,noreferrer'
    );
  });
});
