import { describe, expect, it } from 'vitest';
import { firstWithValue, getPageLinkDestination, hasFieldValue } from './page-link';

describe('hasFieldValue', () => {
  it('needs text in a text field and a src in an image field', () => {
    expect(hasFieldValue({ value: ' Heart Attack ' })).toBe(true);
    expect(hasFieldValue({ value: '   ' })).toBe(false);
    expect(hasFieldValue({ value: { src: '/heart.jpg' } })).toBe(true);
    expect(hasFieldValue({ value: { src: '' } })).toBe(false);
    expect(hasFieldValue(undefined)).toBe(false);
  });
});

describe('firstWithValue', () => {
  it('skips empty overrides and falls back to the next source', () => {
    const fallback = { value: 'Page title' };
    expect(firstWithValue({ value: '' }, null, fallback)).toBe(fallback);
    expect(firstWithValue({ value: '' }, undefined)).toBeUndefined();
  });
});

describe('getPageLinkDestination', () => {
  it('uses the Link override when it has a destination', () => {
    expect(
      getPageLinkDestination(
        { href: 'https://cpr.heart.org', target: '_blank', anchor: 'top' },
        '/health'
      )
    ).toEqual({ href: 'https://cpr.heart.org#top', target: '_blank' });
  });

  it('falls back to the Page Item URL when the override is empty', () => {
    expect(getPageLinkDestination({ href: ' ' }, '/health/conditions')).toEqual({
      href: '/health/conditions',
      target: undefined,
    });
    expect(getPageLinkDestination(undefined, '/health')).toEqual({
      href: '/health',
      target: undefined,
    });
  });

  it('has no destination without either, or for a script link', () => {
    expect(getPageLinkDestination(undefined, undefined)).toBeUndefined();
    expect(getPageLinkDestination({ href: 'javascript:alert(1)' }, undefined)).toBeUndefined();
  });
});
