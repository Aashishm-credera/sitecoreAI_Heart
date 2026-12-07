import { Text } from '@sitecore-content-sdk/nextjs';
import { Button } from '@/design-system/atoms/BaseButton';
import { DescriptionText } from '@/design-system/atoms/DescriptionText';
import { HeadingText } from '@/design-system/atoms/HeadingText';
import { Card, HeroCard, IconCard, NumberedCard } from '@/design-system/molecules/Card';
import type { CardListCardDesign, CardListCardUIProps, CardListUIProps } from './card-list.props';

/**
 * Cards per row, from the Figma list layouts. Numbered and Icon cards go 2 per row from M, then 3
 * from L once there are 3 or more. Simple cards stay 1 per row at M. Hero cards go 3, or 4 once
 * there are 4 or more.
 */
const gridColumns = (design: CardListCardDesign, count: number): string => {
  if (design === 'HeroCard') {
    return count >= 4 ? 'md:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-2 lg:grid-cols-3';
  }
  const large = count >= 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2';
  return design === 'Default' ? large : `md:grid-cols-2 ${large}`;
};

function CardListItem({
  card,
  design,
  number,
}: {
  card: CardListCardUIProps;
  design: CardListCardDesign;
  number: number;
}) {
  const title = <Text field={card.TitleField} />;
  const description = card.DescriptionField ? <Text field={card.DescriptionField} /> : undefined;

  switch (design) {
    case 'NumberedCard':
      return <NumberedCard number={number} title={title} description={description} />;
    case 'IconCard':
      return <IconCard title={title} description={description} icon={card.icon} />;
    case 'HeroCard':
      return (
        <HeroCard
          title={title}
          description={description}
          image={card.image ?? null}
          // Page Builder keeps a card without a destination so its fields stay editable.
          link={card.link ?? { href: '#' }}
          tint={card.tint}
        />
      );
    case 'Default':
      return (
        <Card
          title={title}
          description={description}
          image={card.image}
          link={card.link}
          isExternal={card.isExternal}
        />
      );
  }
}

/**
 * Card List: an optional heading, description and call to action around a grid of cards that
 * all share one design, chosen by the list's variant. The Numbered Card List is an ordered list
 * and numbers its cards itself, so the numbers follow the content tree order.
 */
export function CardList({
  id,
  className = '',
  variant,
  cardDesign,
  HeadingField,
  DescriptionField,
  LinkField,
  Cards,
  isPageEditing = false,
}: CardListUIProps) {
  const ListTag = variant === 'NumberedCardList' ? 'ol' : 'ul';
  // Figma's Hero list cards are 3:4 portraits at every breakpoint.
  const heroShape = cardDesign === 'HeroCard' ? '[--card-aspect-ratio:3/4]' : '';

  return (
    <section
      id={id}
      // `component` + `data-class-change` let Page Builder swap the Card Fill Color class live.
      className={`component flex w-full min-w-0 flex-col gap-ahav2-stack-xl ${className}`}
      data-class-change
    >
      {HeadingField && <HeadingText HeadingField={HeadingField} isEditing={isPageEditing} />}
      {DescriptionField && (
        <DescriptionText DescriptionField={DescriptionField} isEditing={isPageEditing} />
      )}
      {Cards.length > 0 && (
        <ListTag
          // Safari drops list semantics from a list without bullets unless the role is explicit,
          // and the Numbered Card List's order must reach screen readers.
          // eslint-disable-next-line jsx-a11y/no-redundant-roles
          role="list"
          className={`m-0 grid list-none grid-cols-1 gap-(--ahav2-grid-gutter) p-0 ${gridColumns(cardDesign, Cards.length)} ${heroShape}`}
        >
          {Cards.map((card, index) => (
            <li key={card.id} className="flex min-w-0">
              <CardListItem card={card} design={cardDesign} number={index + 1} />
            </li>
          ))}
        </ListTag>
      )}
      {LinkField && (
        <Button
          variant="link"
          linkField={LinkField}
          editingPlaceholder={isPageEditing ? '[Add link]' : undefined}
        />
      )}
    </section>
  );
}
