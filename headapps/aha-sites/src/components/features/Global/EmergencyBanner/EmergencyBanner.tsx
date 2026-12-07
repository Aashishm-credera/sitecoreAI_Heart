import { JSX } from 'react';
import type { ComponentRendering, Field, PlaceholdersData } from '@sitecore-content-sdk/nextjs';
import { useTranslations } from 'next-intl';
import { getDatasource, getFieldValue } from '@/lib/component-props';
import { getIconName } from '@/components/foundation/icon/icon-field';
import { isHiddenInPageEditing } from '@/components/foundation/partial-design/partial-design';
import { getLinkDestination } from '@/components/foundation/link/link-field';
import { resolveIconName } from '@/design-system/design/icons';
import { EmergencyBanner } from '@/design-system/organisms/EmergencyBanner';
import { CompatibleLink } from '@/components/content-sdk/CompatibleLink';
import { cn } from '@/design-system/lib/cn';
import type { EmergencyBannerFields, EmergencyBannerProps } from './emergency-banner.props';

const DISMISS_KEY = 'dismiss';

/** A Checkbox field arrives as a boolean, or as "1" from some serializers. */
const isChecked = (field: Field<boolean | string> | null | undefined): boolean =>
  field?.value === true || field?.value === '1';

const normalizeId = (value: string | undefined): string =>
  (value ?? '').replace(/[{}]/g, '').toLowerCase();

function findBanner(
  placeholders: PlaceholdersData | undefined,
  matches: (rendering: ComponentRendering) => boolean
): ComponentRendering | undefined {
  for (const children of Object.values(placeholders ?? {})) {
    for (const child of children) {
      if (matches(child)) return child;
      const nested = findBanner(child.placeholders, matches);
      if (nested) return nested;
    }
  }
  return undefined;
}

export const Default = ({
  fields,
  params,
  page,
  rendering,
}: EmergencyBannerProps): JSX.Element | null => {
  // The dictionary is namespaced by site in src/i18n/request.ts.
  const t = useTranslations(page.siteName);

  // On a page it comes from a partial design and can't be edited there, so Page
  // Builder hides it; authors edit it in the partial design.
  if (isHiddenInPageEditing(page)) {
    return null;
  }

  const isEditing = page.mode.isEditing;
  const datasource = getDatasource(fields);

  // No datasource: nothing on the published page, a hint in Page Builder.
  if (!datasource || Object.keys(datasource).length === 0) {
    return isEditing ? (
      <span className="is-empty-hint">Missing Emergency Banner Datasource</span>
    ) : null;
  }

  // The droptree is empty, or the selected Emergency Message was deleted or not published.
  const emergencyMessage = datasource.MessageDetails?.targetItem;
  if (!emergencyMessage) {
    return isEditing ? (
      <span className="is-empty-hint">Select an Emergency Message for this Emergency Banner</span>
    ) : null;
  }

  // A page can include this notice through both Header and a separate partial design.
  // Choose from this page's layout, rather than global state that survives navigation.
  if (!isEditing && rendering.uid) {
    const datasourceId = normalizeId(rendering.dataSource || datasource.id);
    const messageId = normalizeId(emergencyMessage.id);
    const first = findBanner(page.layout?.sitecore.route?.placeholders, (candidate) => {
      if (candidate.componentName !== rendering.componentName) return false;
      const candidateDatasource = getDatasource(
        candidate.fields as EmergencyBannerProps['fields']
      ) as EmergencyBannerFields | undefined;
      return Boolean(
        (datasourceId &&
          datasourceId === normalizeId(candidate.dataSource || candidateDatasource?.id)) ||
        (messageId &&
          messageId === normalizeId(candidateDatasource?.MessageDetails?.targetItem?.id))
      );
    });
    if (first?.uid && normalizeId(first.uid) !== normalizeId(rendering.uid)) return null;
  }

  const iconName = getIconName(getFieldValue(emergencyMessage.Icon));
  const resolvedIcon = resolveIconName(iconName, null);
  const messageField = getFieldValue(emergencyMessage.Message);
  const linkField = getFieldValue(emergencyMessage.Link);

  const hasMessage = Boolean(messageField?.value?.trim());
  // The message supplies the visible link text; the General Link's text may be empty.
  const destination = getLinkDestination(linkField?.value);

  if (!hasMessage && !isEditing) {
    return null;
  }

  const showDismissButton = !isChecked(getFieldValue(datasource.HideDismissButton));
  const dismissLabel = t.has(DISMISS_KEY) ? t(DISMISS_KEY) : undefined;

  return (
    <>
      {isEditing && showDismissButton && !dismissLabel && (
        <span className="is-empty-hint">Missing dictionary phrase: {DISMISS_KEY}</span>
      )}
      <EmergencyBanner
        enabled
        id={params.RenderingIdentifier || undefined}
        className={cn('component', params.styles?.trim())}
        icon={resolvedIcon ?? 'interface/alerts-feedback/alert-triangle'}
        message={messageField?.value ?? null}
        messageField={messageField}
        action={
          destination && linkField
            ? {
                kind: 'link',
                href: destination.href,
                linkElement: (
                  <CompatibleLink
                    field={linkField}
                    rel={destination.target === '_blank' ? 'noopener noreferrer' : undefined}
                  />
                ),
              }
            : { kind: 'text' }
        }
        dismissText={dismissLabel}
        dismissAccessibleLabel={dismissLabel}
        dismissible={showDismissButton}
        isPageEditing={isEditing}
      />
    </>
  );
};
