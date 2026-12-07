import type { ReactNode } from 'react';
import type { Field, RichTextField } from '@sitecore-content-sdk/nextjs';
import type { ActionTarget } from '@/design-system/atoms/BaseActionLink';

export type DynamicCardPresentation = 1 | 2 | 3 | 4 | 5 | 6;

/** Resolved by the caller from the actual source template, never inferred from field names. */
export type DynamicCardSource =
  | { type: 'page'; contentType?: string | null }
  | { type: 'External News'; contentType?: string | null }
  | { type: 'Events' }
  | { type: 'Video Stream' }
  | { type: 'Podcast' };

export type DynamicCardLayout =
  | { style: 'content'; columns: 3 | 4 }
  | { style: 'event-finder-news-listing' }
  | { style: 'horizontal'; columns: 1 | 2; imagePosition?: 'left' | 'right' };

type ExternalDomainAccessibility =
  | { isExternalDomain: true; ExternalDomainDescriptionField: Field<string> }
  | { isExternalDomain?: false; ExternalDomainDescriptionField?: never };

/**
 * Frontend view model, following CardListUIProps' whole-field convention. These are UI props,
 * not datasource/GraphQL aliases. No template IDs or backend schema are defined here.
 */
export type DynamicCardItem = ExternalDomainAccessibility & {
  id: string;
  source?: DynamicCardSource | null;
  TitleField: Field<string>;
  DescriptionField?: Field<string> | null;
  /** As in CardListUIProps: the caller passes SDK NextImage with authored alt/focal point. */
  image?: ReactNode;
  /** Authored/localized label; falls back to the verified content-type name. */
  LabelField?: Field<string> | null;
  /** Localized display text, including units/prefixes: e.g. "Updated December 2, 2026". */
  PublicationDateField?: Field<string> | null;
  ReadingTimeField?: Field<string> | null;
  UpdatedDateField?: Field<string> | null;
  EventDateTimeField?: Field<string> | null;
  EventLocationField?: Field<string> | null;
  DurationField?: Field<string> | null;
  /** Existing action model. Video accepts a configured modal action only. */
  action?: ActionTarget;
};

export interface DynamicCardProps {
  card: DynamicCardItem;
  layout?: DynamicCardLayout;
  isPageEditing?: boolean;
  /** Client-side integration seam for work item 245622; no player is implemented here. */
  onVideoRequest?: (card: DynamicCardItem) => void;
}

export interface DynamicCardFieldTextProps {
  field?: Field<string> | null;
  isPageEditing: boolean;
}

export interface DynamicCardListProps {
  id?: string;
  /** Pass the rendering's params.styles here, as with the existing Card List. */
  className?: string;
  HeadingField?: RichTextField | null;
  DescriptionField?: RichTextField | null;
  Cards?: readonly (DynamicCardItem | null)[] | null;
  layout?: DynamicCardLayout;
  isPageEditing?: boolean;
  onVideoRequest?: DynamicCardProps['onVideoRequest'];
}
