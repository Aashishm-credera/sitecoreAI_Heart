import type { AhaPageMetadataFields } from './metadata.types';

/**
 * Shorter page title for navigation and breadcrumb components: Navigation Title, falling back to Page Title.
 */
export function getNavigationTitle(fields?: AhaPageMetadataFields | null, fallback = ''): string {
  const navigationTitle = fields?.NavigationTitle?.value?.trim();
  const pageTitle = fields?.PageTitle?.value?.trim();

  return navigationTitle || pageTitle || fallback;
}
