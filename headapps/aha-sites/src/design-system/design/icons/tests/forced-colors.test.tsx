import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { buttonVariants } from '@/design-system/atoms/BaseButton/button-variants';
import { AhaIcon } from '@/design-system/design/icons';

// High-contrast modes repaint backgrounds in the page colour. Monochrome icons are a masked
// background, so without these they vanish there: an icon-only Search button turns empty.
describe('monochrome icons in high-contrast mode', () => {
  it('paints AhaIcon in the system text colour', () => {
    const html = renderToStaticMarkup(
      <AhaIcon name="interface/arrows/chevron-down" size="sm" aria-hidden />
    );
    expect(html).toContain('forced-colors:bg-[CanvasText]');
    expect(html).toContain('forced-colors:forced-color-adjust-none');
  });

  it('paints a button icon in the system text colour', () => {
    const classes = buttonVariants({ variant: 'primary' });
    expect(classes).toContain(
      'forced-colors:data-[icon-color-mode=monochrome]:after:bg-[CanvasText]'
    );
  });
});
