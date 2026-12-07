export type DynamicCardLayoutPreset =
  'content-3' | 'content-4' | 'listing' | 'horizontal-1' | 'horizontal-2';

export type DynamicCardSample =
  | 'figma'
  | 'all'
  | 'resource'
  | 'article'
  | 'external-news'
  | 'health-guide'
  | 'event'
  | 'video'
  | 'podcast';

export interface DynamicCardListPlaygroundProps {
  layoutPreset: DynamicCardLayoutPreset;
  sample: DynamicCardSample;
  cardCount: number;
  imagePosition: 'left' | 'right';
  heading: string;
  showDescription: boolean;
}
