import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { isLabelVariant, LABEL_VARIANTS, Label } from '@/design-system/atoms/Label';

const getIconTag = (html: string): string =>
  html.match(/<[^>]*data-aha-icon="[^"]*"[^>]*>/)?.[0] ?? '';

describe('Label atom', () => {
  it('renders the content and default neutral variant', () => {
    const html = renderToStaticMarkup(<Label>General information</Label>);

    expect(html).toContain('General information');
    expect(html).toContain('bg-(--aha-surface-default-secondary)');
    expect(html).toContain('text-(--badge-foreground-neutral)');
  });

  it('uses the shared responsive Figma label typography and shape', () => {
    const html = renderToStaticMarkup(<Label variant="success">Recommended</Label>);

    expect(html).toContain('font-(family-name:--aha-font-family-body)');
    expect(html).toContain('font-medium');
    expect(html).toContain('text-(length:--aha-font-size-text-sm)');
    expect(html).toContain('leading-(--aha-font-line-height-text-sm)');
    expect(html).toContain('text-(--badge-foreground-success)');
    expect(html).toContain('rounded-(--aha-radius-md)');
    expect(html).toContain('gap-(--aha-spacing-gap-sm)');
    expect(html).toContain('px-(--aha-spacing-inset-sm)');
    expect(html).toContain('min-h-(--aha-size-xs)');
    expect(html).toContain('py-(--aha-spacing-inset-xs)');
    expect(html).toContain('min-w-0 wrap-anywhere whitespace-normal');
    expect(html).not.toContain('shrink-0');
  });

  it('lets long labels wrap and grow within the available width', () => {
    const text = 'Blue Gray (Missing Label color) Please log a bug for this.';
    const html = renderToStaticMarkup(<Label variant="slate">{text}</Label>);

    expect(html).toContain(text);
    expect(html).toContain('max-w-full');
    expect(html).toContain('wrap-anywhere whitespace-normal');
    expect(html).not.toContain('whitespace-nowrap');
    expect(html).not.toContain('max-w-none');
    expect(html).not.toMatch(/(?:^|\s)h-\(--aha-size-xs\)/);
  });

  it.each(LABEL_VARIANTS)('renders the %s variant', (variant) => {
    const html = renderToStaticMarkup(<Label variant={variant}>{variant}</Label>);

    expect(html).toContain(`>${variant}</span>`);
  });

  it.each([
    ['neutral', 'bg-(--aha-surface-default-secondary)', 'text-(--badge-foreground-neutral)'],
    ['white', 'bg-(--aha-surface-default-primary)', 'text-(--badge-foreground-neutral)'],
    ['slate', 'bg-(--aha-color-palette-gray-blue-50)', 'text-(--badge-foreground-slate)'],
    ['sky', 'bg-(--aha-color-palette-blue-light-50)', 'text-(--badge-foreground-sky)'],
    ['blue', 'bg-(--aha-color-palette-blue-50)', 'text-(--badge-foreground-blue)'],
    ['indigo', 'bg-(--aha-color-palette-indigo-50)', 'text-(--badge-foreground-indigo)'],
    ['purple', 'bg-(--aha-color-palette-purple-50)', 'text-(--badge-foreground-purple)'],
    ['pink', 'bg-(--aha-color-palette-pink-50)', 'text-(--badge-foreground-pink)'],
    ['orange', 'bg-(--aha-color-palette-orange-50)', 'text-(--badge-foreground-orange)'],
    ['error', 'bg-(--aha-feedback-error-bg-primary)', 'text-(--badge-foreground-error)'],
    ['warning', 'bg-(--aha-feedback-warning-bg-primary)', 'text-(--badge-foreground-warning)'],
    ['success', 'bg-(--aha-feedback-success-bg-primary)', 'text-(--badge-foreground-success)'],
  ] as const)('uses the Figma color tokens for %s (247387)', (variant, background, foreground) => {
    const html = renderToStaticMarkup(<Label variant={variant}>Label</Label>);

    expect(html).toContain(background);
    expect(html).toContain(foreground);
  });

  it('does not render an icon by default', () => {
    const html = renderToStaticMarkup(
      <Label icon="interface/general/check" variant="success">
        Approved
      </Label>
    );

    expect(html).not.toContain('data-aha-icon="interface/general/check"');
    expect(html).toContain('Approved');
  });

  it('renders a leading Sitecore icon when requested', () => {
    const html = renderToStaticMarkup(
      <Label icon="interface/general/check" iconPosition="left" variant="success">
        Approved
      </Label>
    );

    expect(getIconTag(html)).toContain('order-first');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('ps-(--aha-spacing-inset-sm)');
    expect(html).toContain('pe-(--aha-spacing-inset-md)');
    expect(getIconTag(html)).not.toContain('color:');
  });

  it('renders the icon on the right when requested', () => {
    const html = renderToStaticMarkup(
      <Label icon="interface/general/check" iconPosition="right" variant="success">
        Approved
      </Label>
    );

    expect(getIconTag(html)).toContain('order-last');
    expect(getIconTag(html)).not.toMatch(/(?:^|\s)order-first/);
    expect(html).toContain('ps-(--aha-spacing-inset-md)');
    expect(html).toContain('pe-(--aha-spacing-inset-sm)');
  });

  it('lets an ancestor Label Icon Position style override the icon position', () => {
    const html = renderToStaticMarkup(
      <Label icon="interface/general/check" iconPosition="left" variant="success">
        Approved
      </Label>
    );
    const icon = getIconTag(html);

    // Rendering styles (label-icon-left / label-icon-right) on an ancestor win over the prop.
    expect(icon).toContain('[.label-icon-left_&amp;]:order-first');
    expect(icon).toContain('[.label-icon-right_&amp;]:order-last');
    expect(html).toContain('[.label-icon-left_&amp;]:ps-(--aha-spacing-inset-sm)');
    expect(html).toContain('[.label-icon-left_&amp;]:pe-(--aha-spacing-inset-md)');
    expect(html).toContain('[.label-icon-right_&amp;]:ps-(--aha-spacing-inset-md)');
    expect(html).toContain('[.label-icon-right_&amp;]:pe-(--aha-spacing-inset-sm)');
  });

  it('does not add override padding when no icon is shown', () => {
    const html = renderToStaticMarkup(<Label variant="success">Approved</Label>);

    expect(html).not.toContain('label-icon-');
  });

  it('supports caller classes and span attributes', () => {
    const html = renderToStaticMarkup(
      <Label className="custom-label" data-testid="shared-label">
        Shared
      </Label>
    );

    expect(html).toContain('custom-label');
    expect(html).toContain('data-testid="shared-label"');
  });

  it('validates variant values', () => {
    expect(isLabelVariant('warning')).toBe(true);
    expect(isLabelVariant('unknown')).toBe(false);
  });
});
