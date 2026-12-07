import type { ComponentRendering } from '@sitecore-content-sdk/nextjs';
import { describe, expect, it } from 'vitest';
import { hasPlaceholderContent } from './placeholder-content';

const rendering = (placeholders: Record<string, unknown[]>) =>
  ({ componentName: 'Test', placeholders }) as unknown as ComponentRendering;

describe('hasPlaceholderContent', () => {
  it('matches a dynamic placeholder by its prefix', () => {
    expect(hasPlaceholderContent(rendering({ 'nav-col1-{*}': [{}] }), 'nav-col1')).toBe(true);
    expect(hasPlaceholderContent(rendering({ 'nav-col1-3': [{}] }), 'nav-col1')).toBe(true);
  });

  it('ignores empty placeholders and other names', () => {
    expect(hasPlaceholderContent(rendering({ 'nav-col1-{*}': [] }), 'nav-col1')).toBe(false);
    expect(hasPlaceholderContent(rendering({ 'nav-col10-{*}': [{}] }), 'nav-col1')).toBe(false);
    expect(hasPlaceholderContent(rendering({}), 'nav-col1')).toBe(false);
    expect(hasPlaceholderContent({ componentName: 'Test' } as ComponentRendering, 'nav-col1')).toBe(
      false
    );
  });
});
