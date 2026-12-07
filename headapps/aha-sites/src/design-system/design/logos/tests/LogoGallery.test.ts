import { describe, expect, it } from 'vitest';
import { sortLogoIds, sortLogos } from '../stories/filter-logos';
import { logoDefinitions } from '../registry';

describe('logo gallery sorting', () => {
  it('sorts by displayed label and then canonical ID', () => {
    const selected = [
      'partner/sectigo',
      'aha/wordmark',
      'partner/charity-navigator',
      'aha/logomark',
    ].map((id) => logoDefinitions.find((logo) => logo.id === id)!);

    expect(sortLogos(selected).map((logo) => logo.id)).toEqual([
      'aha/logomark',
      'aha/wordmark',
      'partner/charity-navigator',
      'partner/sectigo',
    ]);
  });

  it('sorts Playground name values alphabetically by canonical ID', () => {
    const selected = ['partner/sectigo', 'aha/wordmark', 'aha/logomark'].map((id) =>
      logoDefinitions.find((logo) => logo.id === id)!
    );

    expect(sortLogoIds(selected)).toEqual(['aha/logomark', 'aha/wordmark', 'partner/sectigo']);
  });
});
