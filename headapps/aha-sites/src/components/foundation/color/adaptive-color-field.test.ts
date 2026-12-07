import { describe, expect, it } from 'vitest';
import { toAdaptiveColor } from './adaptive-color-field';

describe('toAdaptiveColor', () => {
  it('accepts hex colours with or without the hash', () => {
    expect(toAdaptiveColor({ value: '#C10E21' })).toBe('#C10E21');
    expect(toAdaptiveColor({ value: ' 2a1f14 ' })).toBe('#2a1f14');
    expect(toAdaptiveColor({ value: '#abc' })).toBe('#abc');
  });

  it('rejects empty and non-hex values', () => {
    expect(toAdaptiveColor(undefined)).toBeUndefined();
    expect(toAdaptiveColor({ value: '' })).toBeUndefined();
    expect(toAdaptiveColor({ value: 'red' })).toBeUndefined();
    expect(toAdaptiveColor({ value: '#12345' })).toBeUndefined();
    expect(toAdaptiveColor({ value: '#fff;background:url(x)' })).toBeUndefined();
  });
});
