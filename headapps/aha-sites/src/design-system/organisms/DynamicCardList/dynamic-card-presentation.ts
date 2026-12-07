import { safeActionTarget } from '@/design-system/lib/action-target';
import type { ActionTarget } from '@/design-system/atoms/BaseActionLink';
import type {
  DynamicCardItem,
  DynamicCardLayout,
  DynamicCardPresentation,
  DynamicCardSource,
} from './dynamic-card-list.props';

const PAGE_PRESENTATIONS: Readonly<Record<string, DynamicCardPresentation>> = {
  Tool: 1,
  Research: 1,
  Infographic: 1,
  Statistics: 1,
  Resource: 1,
  Article: 2,
  Story: 2,
  'American Heart News': 2,
  'Health Guide': 3,
};

/** Unknown tags and missing sources are omitted, never silently presented as another type. */
export function getDynamicCardPresentation(
  source?: DynamicCardSource | null
): DynamicCardPresentation | null {
  switch (source?.type) {
    case 'page':
      return Object.hasOwn(PAGE_PRESENTATIONS, source.contentType ?? '')
        ? PAGE_PRESENTATIONS[source.contentType!]
        : null;
    case 'External News':
      return 2;
    case 'Events':
      return 4;
    case 'Video Stream':
      return 5;
    case 'Podcast':
      return 6;
    default:
      return null;
  }
}

export function getDynamicCardLabel(card: DynamicCardItem): string | null {
  const source = card.source;
  switch (source?.type) {
    case 'page':
    case 'External News':
      return source.contentType && Object.hasOwn(PAGE_PRESENTATIONS, source.contentType)
        ? source.contentType
        : null;
    case 'Events':
      return 'Event';
    case 'Video Stream':
      return 'Video';
    case 'Podcast':
      return 'Podcast';
    default:
      return null;
  }
}

export const hasExternalLabelArrow = (source?: DynamicCardSource | null): boolean =>
  source?.type === 'External News' || source?.type === 'Events' || source?.type === 'Podcast';

export function getDynamicCardAction(card: DynamicCardItem): ActionTarget | undefined {
  const action = safeActionTarget(card.action);
  if (!action) return undefined;
  if ('modalId' in action) return action;
  if (getDynamicCardPresentation(card.source) === 5) return undefined;
  // The ticket supports the current tab and a new tab; arbitrary browsing-context names do not
  // become a third navigation mode through the more permissive shared action type.
  return !action.target || action.target === '_self' || action.target === '_blank'
    ? action
    : undefined;
}

export function canRenderDynamicCard(card: DynamicCardItem | null): card is DynamicCardItem {
  return Boolean(
    card?.id && card.TitleField?.value?.trim() && getDynamicCardPresentation(card.source)
  );
}

export function dynamicCardGrid(layout: DynamicCardLayout): string {
  switch (layout.style) {
    case 'event-finder-news-listing':
      return 'md:grid-cols-2 lg:grid-cols-4';
    case 'horizontal':
      return layout.columns === 2 ? 'lg:grid-cols-2' : '';
    case 'content':
      return layout.columns === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3';
  }
}
