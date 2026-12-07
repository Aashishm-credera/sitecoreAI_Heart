import { describe, expect, it } from 'vitest';
import { isSafeMediaSource, safeActionTarget } from '../action-target';

describe('resolved footer actions and media', () => {
  it('accepts relative, anchored, web, telephone and email actions', () => {
    for (const href of [
      '/health',
      '#section',
      'https://www.heart.org',
      'http://www.heart.org',
      'mailto:info@example.org',
      'tel:18002428721',
    ])
      expect(safeActionTarget({ href })).toEqual({ href, target: undefined });
    expect(safeActionTarget({ href: ' /health ', target: ' _BLANK ' })).toEqual({
      href: '/health',
      target: '_blank',
    });
    expect(safeActionTarget({ href: '/', target: '_self' })).toEqual({
      href: '/',
      target: '_self',
    });
  });
  it('rejects empty and executable actions and preserves configured modals', () => {
    expect(safeActionTarget()).toBeUndefined();
    for (const href of [
      '',
      ' ',
      'javascript:alert(1)',
      'data:text/html,hello',
      'vbscript:evil',
      'https://[',
      'java\nscript:evil',
    ])
      expect(safeActionTarget({ href })).toBeUndefined();
    expect(safeActionTarget({ modalId: 'partner', hasPopup: 'dialog' })).toEqual({
      modalId: 'partner',
      hasPopup: 'dialog',
    });
    expect(safeActionTarget({ modalId: ' ' })).toBeUndefined();
  });
  it('accepts only relative and web media sources', () => {
    for (const src of [
      '/logos/aha.svg',
      'https://example.org/image.svg',
      '//example.org/image.png',
    ])
      expect(isSafeMediaSource(src)).toBe(true);
    for (const src of [
      undefined,
      '',
      'mailto:info@example.org',
      'tel:1',
      'javascript:evil',
      'data:image/svg+xml,test',
    ])
      expect(isSafeMediaSource(src)).toBe(false);
  });
});
