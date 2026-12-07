import type { ComponentRendering, Page } from '@sitecore-content-sdk/nextjs';
import { getDatasource, type CompatibleDatasource } from '@/lib/component-props';

const findRendering = (
  placeholders: ComponentRendering['placeholders'],
  componentName: string
): ComponentRendering | undefined => {
  for (const renderings of Object.values(placeholders ?? {})) {
    for (const rendering of renderings) {
      if (rendering.componentName === componentName) return rendering;
      const nested = findRendering(rendering.placeholders, componentName);
      if (nested) return nested;
    }
  }
  return undefined;
};

/**
 * The fields of the first rendering named `componentName` on the page, from the layout data, which
 * holds every rendering with its resolved fields (Component GraphQL Query results included),
 * partial designs and nested placeholders included. Undefined when the page has no such rendering.
 */
export const findRenderingFields = <T extends object>(
  page: Page,
  componentName: string
): T | undefined =>
  // Layout data types every component's fields generically; the caller names the shape.
  findRendering(page.layout.sitecore.route?.placeholders, componentName)?.fields as T | undefined;

/** The datasource of the first rendering named `componentName`, or undefined when it is empty. */
export const findRenderingDatasource = <T extends object>(
  page: Page,
  componentName: string
): T | undefined => {
  const datasource = getDatasource(
    findRenderingFields<CompatibleDatasource<T>>(page, componentName)
  );
  return datasource && Object.keys(datasource).length > 0 ? datasource : undefined;
};
