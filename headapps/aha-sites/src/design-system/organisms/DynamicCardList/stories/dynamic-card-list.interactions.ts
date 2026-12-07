import type { PlayFunction } from 'storybook/internal/types';
import type { ReactRenderer } from '@storybook/react';
import { expect, waitFor, within } from 'storybook/test';
import type { DynamicCardListPlaygroundProps } from './dynamic-card-list-playground.props';
import { playgroundLayout } from './DynamicCardListPlayground';

/** Verify rendered geometry and loaded assets, not only responsive class names. */
export const verifyResponsiveLayout: PlayFunction<
  ReactRenderer,
  DynamicCardListPlaygroundProps
> = async ({ canvasElement, globals, args }) => {
  await document.fonts.ready;
  const width = window.innerWidth;
  const viewport = globals.viewport as { value?: string } | undefined;
  const presetWidths: Record<string, number> = { mobile: 390, md: 768, lg: 1280, xl: 1600 };
  if (viewport?.value && presetWidths[viewport.value]) {
    await expect(width).toBe(presetWidths[viewport.value]);
  }
  const small = width < 480;
  const layout = playgroundLayout(args);
  const listing = layout.style === 'event-finder-news-listing';
  const horizontal = layout.style === 'horizontal';
  const columns = listing
    ? width >= 1024
      ? 4
      : small
        ? 1
        : 2
    : width >= 1024
      ? (layout.columns ?? 1)
      : 1;
  const margin = width >= 1600 ? 96 : width >= 1024 ? 64 : small ? 20 : 32;
  const gutter = small ? 16 : 24;
  const expectedWidth = (Math.min(width, 1600) - margin * 2 - gutter * (columns - 1)) / columns;
  const list = within(canvasElement).getByRole('list');
  await expect(getComputedStyle(list).gridTemplateColumns.split(' ')).toHaveLength(columns);
  await expect(parseFloat(getComputedStyle(list).gap)).toBe(gutter);
  for (const card of within(list).getAllByRole('button')) {
    const media = card.querySelector<HTMLElement>('[data-card-media]')!;
    const body = card.querySelector<HTMLElement>('[data-card-description]')!;
    const metadata = card.querySelector<HTMLElement>('[data-card-metadata]');
    const title = card.querySelector<HTMLElement>(
      `[id="${card.getAttribute('aria-labelledby')}"]`
    )!;
    const padding = small ? (listing ? 12 : 16) : 20;
    const mediaWidth =
      small && listing ? 80 : horizontal && !small ? 260 : expectedWidth - padding * 2;
    await expect(card.getBoundingClientRect().width).toBeCloseTo(expectedWidth, 1);
    await expect(parseFloat(getComputedStyle(card).paddingTop)).toBe(padding);
    await expect(media.getBoundingClientRect().width).toBeCloseTo(mediaWidth, 1);
    await expect(media.getBoundingClientRect().height).toBeCloseTo(
      small && listing ? 80 : mediaWidth * 0.75,
      1
    );
    await expect(getComputedStyle(title).fontSize).toBe(
      horizontal ? (small ? '18px' : '20px') : '16px'
    );
    if (body) {
      await expect(getComputedStyle(body).fontSize).toBe(
        horizontal || (small && !listing) ? '16px' : '14px'
      );
      await expect(parseFloat(getComputedStyle(body).lineHeight)).toBeCloseTo(
        parseFloat(getComputedStyle(body).fontSize) * 1.4
      );
    }
    if (metadata)
      await expect(getComputedStyle(metadata).fontSize).toBe(small && !listing ? '16px' : '14px');
    if (small && listing) {
      await expect(media.getBoundingClientRect().right).toBeCloseTo(
        card.getBoundingClientRect().right - padding,
        1
      );
      await expect(media.getBoundingClientRect().top).toBeCloseTo(
        card.getBoundingClientRect().top + padding,
        1
      );
      await expect(title.getBoundingClientRect().left).toBeCloseTo(
        card.getBoundingClientRect().left + padding,
        1
      );
    }
    const img = media.querySelector('img')!;
    // Lazy images below the fold must enter the viewport before their load can be asserted.
    img.scrollIntoView();
    await waitFor(() => expect(img.complete && img.naturalWidth > 0).toBe(true));
    await expect(img).toHaveAttribute('alt', '');
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth);
  }
  await expect(list.scrollWidth).toBeLessThanOrEqual(list.clientWidth);
  canvasElement.ownerDocument.defaultView?.scrollTo(0, 0);
};
