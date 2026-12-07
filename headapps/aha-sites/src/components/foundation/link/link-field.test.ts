import { describe, expect, it } from 'vitest';
import { getLinkDestination, isExternalLink } from './link-field';

describe('getLinkDestination', () => {
  it('joins the querystring and anchor onto the href', () => {
    expect(getLinkDestination({ href: '/health', querystring: 'a=1', anchor: 'top' })).toEqual({
      href: '/health?a=1#top',
      target: undefined,
    });
    expect(getLinkDestination({ href: '/health', querystring: '?a=1', anchor: '#top' })).toEqual({
      href: '/health?a=1#top',
      target: undefined,
    });
  });

  it('keeps the target and trims every part', () => {
    expect(getLinkDestination({ href: ' https://cpr.heart.org ', target: ' _blank ' })).toEqual({
      href: 'https://cpr.heart.org',
      target: '_blank',
    });
  });

  it('has no destination for an empty or script link', () => {
    expect(getLinkDestination(undefined)).toBeUndefined();
    expect(getLinkDestination({ href: '   ' })).toBeUndefined();
    expect(getLinkDestination({ href: 'javascript:alert(1)' })).toBeUndefined();
  });
});

describe('isExternalLink', () => {
  it('is true only for the External Link type', () => {
    expect(isExternalLink({ href: 'https://cpr.heart.org', linktype: 'external' })).toBe(true);
    expect(isExternalLink({ href: 'https://cpr.heart.org', linktype: ' External ' })).toBe(true);
    expect(isExternalLink({ href: '/health', linktype: 'internal' })).toBe(false);
    expect(isExternalLink({ href: 'https://www.heart.org/health', linktype: 'internal' })).toBe(
      false
    );
    expect(isExternalLink({ href: '/health' })).toBe(false);
    expect(isExternalLink(undefined)).toBe(false);
  });
});
