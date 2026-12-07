import type { LinkField } from '@sitecore-content-sdk/nextjs';
import type { CompatibleDatasource, CompatibleField, ComponentProps } from '@/lib/component-props';

/** One Nav Link: a child item of the Nav Link List datasource. */
export interface NavLinkFields {
  id: string;
  SecondaryLink?: CompatibleField<LinkField> | null;
}

/** The Nav Link List datasource. */
export interface NavLinkListFields {
  /** The group's heading. Without one the links render flat. */
  PrimaryLink?: CompatibleField<LinkField> | null;
  /** Global Nav Links only: the View All link under the list. */
  ViewAllLink?: CompatibleField<LinkField> | null;
  children?: { results?: Array<NavLinkFields | null> | null } | null;
}

export interface NavLinkListProps extends ComponentProps {
  fields?: CompatibleDatasource<NavLinkListFields>;
}
