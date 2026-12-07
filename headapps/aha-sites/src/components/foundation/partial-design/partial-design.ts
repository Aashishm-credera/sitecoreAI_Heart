import type { Page } from '@sitecore-content-sdk/nextjs';

/** SXA's Partial Design template. */
const PARTIAL_DESIGN_TEMPLATE_ID = 'fd2059fd-6043-4dfe-8c04-e2437ce87634';

const normalizeId = (id: string | undefined): string =>
  (id ?? '').replace(/[{}]/g, '').toLowerCase();

/** True when Page Builder has a Partial Design item open, not a page that uses one. */
export const isEditingPartialDesign = (page: Page): boolean =>
  page.mode.isEditing &&
  normalizeId(page.layout.sitecore.route?.templateId) === PARTIAL_DESIGN_TEMPLATE_ID;

/**
 * Site-wide chrome from a partial design (Global Navigation, Global Footer) can't be edited
 * on a page, only in its partial design, so Page Builder hides it there. It stays in the
 * partial design itself, the Design Library, preview and the published site.
 */
export const isHiddenInPageEditing = (page: Page): boolean =>
  page.mode.isEditing && !page.mode.isDesignLibrary && !isEditingPartialDesign(page);
