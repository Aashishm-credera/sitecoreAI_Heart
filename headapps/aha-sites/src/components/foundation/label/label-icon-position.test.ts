import { describe, expect, it } from 'vitest';
import { parseLabelIconPosition } from './label-icon-position';

describe('parseLabelIconPosition', () => {
  it('normalizes droplist values', () => {
    expect(parseLabelIconPosition('Left')).toBe('left');
    expect(parseLabelIconPosition('Right')).toBe('right');
    expect(parseLabelIconPosition(' RIGHT ')).toBe('right');
  });

  it('returns undefined for empty or unknown values', () => {
    expect(parseLabelIconPosition('')).toBeUndefined();
    expect(parseLabelIconPosition('Center')).toBeUndefined();
    expect(parseLabelIconPosition(undefined)).toBeUndefined();
    expect(parseLabelIconPosition(null)).toBeUndefined();
  });
});
