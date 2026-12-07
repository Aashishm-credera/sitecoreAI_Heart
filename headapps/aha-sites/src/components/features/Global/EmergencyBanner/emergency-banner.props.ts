import type { Field, Item, LinkField } from '@sitecore-content-sdk/nextjs';
import type { CompatibleDatasource, CompatibleField, ComponentProps } from '@/lib/component-props';

/**
 * Fields of an Emergency Message item (the item the banner's Message droptree points to).
 * Field names are case-sensitive JSON keys from the rendering's GraphQL query.
 */
export interface EmergencyMessageFields {
  id?: string;
  Message?: CompatibleField<Field<string>>;
  Link?: CompatibleField<LinkField>;
  /** Icon item reference; resolve it with `getIconName` from foundation/icon/icon-field. */
  Icon?: CompatibleField<Item>;
}

/**
 * Droptree reference to an Emergency Message item. `targetItem` is null when the field is empty
 * or the referenced item was deleted or not published.
 */
export interface EmergencyMessageReference {
  targetItem?: EmergencyMessageFields | null;
}

export interface EmergencyBannerFields {
  id?: string;
  MessageDetails?: EmergencyMessageReference | null;
  /** Checkbox field: arrives as a boolean, or as "1" from some serializers. */
  HideDismissButton?: CompatibleField<Field<boolean | string>> | null;
}

export interface EmergencyBannerProps extends ComponentProps {
  fields?: CompatibleDatasource<EmergencyBannerFields>;
}
