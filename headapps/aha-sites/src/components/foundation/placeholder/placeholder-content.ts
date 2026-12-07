import type { ComponentRendering } from '@sitecore-content-sdk/nextjs';

/**
 * True when a rendering's dynamic placeholder holds any components. Layout data keys a dynamic
 * placeholder as `name-{*}` until AppPlaceholder resolves it, so it is matched by its prefix
 * rather than by the full key.
 */
export const hasPlaceholderContent = (rendering: ComponentRendering, prefix: string): boolean =>
  Object.entries(rendering.placeholders ?? {}).some(
    ([key, components]) => key.startsWith(`${prefix}-`) && components.length > 0
  );
