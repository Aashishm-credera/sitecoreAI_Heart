import {
  LayoutServicePageState,
  NextImage,
  SitecoreProviderReactContext,
  noopLoadImportMap,
  type Page,
} from '@sitecore-content-sdk/nextjs';
import type { ReactNode } from 'react';
import type { DynamicCardItem } from '../dynamic-card-list.props';
import kayaking from './assets/kayaking.jpg';
import familyAtBeach from './assets/family-at-beach.jpg';
import glassOfWater from './assets/glass-of-water.jpg';

const page: Page = {
  layout: { sitecore: { context: {}, route: null } },
  locale: 'en',
  mode: {
    name: LayoutServicePageState.Normal,
    designLibrary: { isVariantGeneration: false },
    isNormal: true,
    isPreview: false,
    isEditing: false,
    isDesignLibrary: false,
  },
};

export function PublishedSitecore({ children }: { children: ReactNode }) {
  return (
    <SitecoreProviderReactContext.Provider
      value={{ page, componentMap: new Map(), loadImportMap: noopLoadImportMap }}
    >
      {children}
    </SitecoreProviderReactContext.Provider>
  );
}

// Next static imports are objects; Storybook/Vite imports resolve to bundled asset URLs.
const imageSource = (asset: string | { src: string }) =>
  typeof asset === 'string' ? asset : asset.src;

function sampleImage(asset: string | { src: string }, width: number, height: number) {
  return (
    <NextImage
      field={{ value: { src: imageSource(asset), alt: '', width, height } }}
      alt=""
      fill
      unoptimized
      sizes="100vw"
    />
  );
}

const shared = {
  TitleField: { value: 'Small steps for a healthier heart' },
  DescriptionField: {
    value: 'Explore practical advice and resources to support your heart health.',
  },
  image: sampleImage(kayaking, 711, 559),
  action: { href: '/healthy-living' },
};

/** Exact photography and copy from the populated Figma card examples. */
export const figmaSampleCards: DynamicCardItem[] = [
  {
    ...shared,
    id: 'figma-article',
    source: { type: 'page', contentType: 'Article' },
    TitleField: { value: 'Making heart health part of family life' },
    DescriptionField: { value: 'How families find time for healthier habits together.' },
    PublicationDateField: { value: 'Sep 26, 2026' },
    ReadingTimeField: { value: '5 min read' },
  },
  {
    ...shared,
    id: 'figma-story',
    source: { type: 'page', contentType: 'Story' },
    TitleField: { value: 'Small habits, healthier days' },
    DescriptionField: {
      value: 'An everyday look at the routines that shape a heart-health journey.',
    },
    image: sampleImage(familyAtBeach, 800, 613),
    PublicationDateField: { value: 'Mar 2, 2026' },
    ReadingTimeField: { value: '7 min read' },
  },
  {
    ...shared,
    id: 'figma-video',
    source: { type: 'Video Stream' },
    TitleField: { value: 'Watch: a closer look at Hands-Only CPR' },
    DescriptionField: {
      value: 'A short demonstration with an American Heart Association instructor.',
    },
    image: sampleImage(glassOfWater, 2121, 1414),
    DurationField: { value: '3 min' },
    action: { modalId: 'example-video' },
  },
];

const external = {
  isExternalDomain: true,
  ExternalDomainDescriptionField: { value: 'Opens external domain' },
  action: { href: 'https://example.org/heart-health#resources', target: '_blank' },
} as const;

export const dynamicCardFixtures: DynamicCardItem[] = [
  { ...shared, id: 'tool', source: { type: 'page', contentType: 'Tool' } },
  {
    ...shared,
    id: 'article',
    source: { type: 'page', contentType: 'Article' },
    PublicationDateField: { value: 'December 2, 2026' },
    ReadingTimeField: { value: '5 min read' },
  },
  {
    ...shared,
    id: 'guide',
    source: { type: 'page', contentType: 'Health Guide' },
    UpdatedDateField: { value: 'Updated December 2, 2026' },
  },
  {
    ...shared,
    ...external,
    id: 'event',
    image: sampleImage(familyAtBeach, 800, 613),
    source: { type: 'Events' },
    TitleField: { value: 'Join a community heart health event' },
    EventDateTimeField: { value: 'December 12, 2026 · 10:00 AM ET' },
    EventLocationField: { value: 'In person · Dallas, Texas' },
  },
  {
    ...shared,
    id: 'video',
    image: sampleImage(glassOfWater, 2121, 1414),
    source: { type: 'Video Stream' },
    TitleField: { value: 'Make movement part of your day' },
    DurationField: { value: '4 min' },
    action: { modalId: 'example-video' },
  },
  {
    ...shared,
    ...external,
    id: 'podcast',
    source: { type: 'Podcast' },
    TitleField: { value: 'Listen to heart health conversations' },
    DurationField: { value: '25 min' },
  },
];

export const externalNewsFixture: DynamicCardItem = {
  ...dynamicCardFixtures[1],
  ...external,
  id: 'external-news',
  source: { type: 'External News', contentType: 'American Heart News' },
};

export const repeatedCards = (count: number): DynamicCardItem[] =>
  Array.from({ length: count }, (_, index) => ({
    ...dynamicCardFixtures[index % dynamicCardFixtures.length],
    id: `example-${index}`,
  }));
