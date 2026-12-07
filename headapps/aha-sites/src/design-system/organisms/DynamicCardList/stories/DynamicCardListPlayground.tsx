import { DynamicCardList } from '../DynamicCardList';
import type { DynamicCardItem, DynamicCardLayout } from '../dynamic-card-list.props';
import type {
  DynamicCardListPlaygroundProps,
  DynamicCardSample,
} from './dynamic-card-list-playground.props';
import { dynamicCardFixtures, externalNewsFixture, figmaSampleCards } from './fixtures';

export function playgroundLayout({
  layoutPreset,
  imagePosition,
}: Pick<DynamicCardListPlaygroundProps, 'layoutPreset' | 'imagePosition'>): DynamicCardLayout {
  switch (layoutPreset) {
    case 'listing':
      return { style: 'event-finder-news-listing' };
    case 'horizontal-1':
    case 'horizontal-2':
      return {
        style: 'horizontal',
        columns: layoutPreset === 'horizontal-2' ? 2 : 1,
        imagePosition,
      };
    default:
      return { style: 'content', columns: layoutPreset === 'content-4' ? 4 : 3 };
  }
}

const samples: Record<DynamicCardSample, readonly DynamicCardItem[]> = {
  figma: figmaSampleCards,
  all: dynamicCardFixtures,
  resource: [dynamicCardFixtures[0]],
  article: [figmaSampleCards[0]],
  'external-news': [externalNewsFixture],
  'health-guide': [dynamicCardFixtures[2]],
  event: [dynamicCardFixtures[3]],
  video: [figmaSampleCards[2]],
  podcast: [dynamicCardFixtures[5]],
};

export function DynamicCardListPlayground(props: DynamicCardListPlaygroundProps) {
  const source = samples[props.sample] ?? figmaSampleCards;
  const count = Number.isFinite(props.cardCount)
    ? Math.max(1, Math.min(8, Math.floor(props.cardCount)))
    : 3;
  const cards = Array.from({ length: count }, (_, index) => {
    const card = source[index % source.length];
    return {
      ...card,
      id: `${card.id}-${index}`,
      DescriptionField: props.showDescription ? card.DescriptionField : null,
    };
  });

  // The text control edits plain text, while the list accepts an SDK rich-text field.
  const heading = props.heading
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');

  return (
    <DynamicCardList
      HeadingField={heading.trim() ? { value: heading } : null}
      Cards={cards}
      layout={playgroundLayout(props)}
    />
  );
}
