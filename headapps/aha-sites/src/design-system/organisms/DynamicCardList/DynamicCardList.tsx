import { RichText } from '@sitecore-content-sdk/nextjs';
import { DynamicCard } from './DynamicCard';
import { canRenderDynamicCard, dynamicCardGrid } from './dynamic-card-presentation';
import type { DynamicCardListProps } from './dynamic-card-list.props';

export function DynamicCardList({
  id,
  className = '',
  HeadingField,
  DescriptionField,
  Cards,
  layout = { style: 'content', columns: 3 },
  isPageEditing = false,
  onVideoRequest,
}: DynamicCardListProps) {
  const cards = (Cards ?? []).filter(canRenderDynamicCard);

  if (!cards.length && !HeadingField?.value && !DescriptionField?.value && !isPageEditing)
    return null;

  return (
    <section
      id={id}
      className={`component flex w-full min-w-0 flex-col gap-ahav2-stack-xl ${className}`}
      data-class-change
    >
      {(HeadingField?.value?.trim() || (isPageEditing && HeadingField)) && (
        <RichText
          tag="h2"
          field={HeadingField}
          className="m-0 w-full min-w-0 text-ahav2-header-lg wrap-anywhere text-pretty text-ahav2-text-primary"
        />
      )}
      {(DescriptionField?.value?.trim() || (isPageEditing && DescriptionField)) && (
        <RichText
          tag="div"
          field={DescriptionField}
          className="w-full min-w-0 text-ahav2-body-md wrap-anywhere text-ahav2-text-secondary [&_:where(p,ul,ol)]:m-0 [&_:where(p,ul,ol)+:where(p,ul,ol)]:mt-ahav2-stack-md [&_ul]:list-disc [&_ol]:list-decimal [&_:where(ul,ol)]:ps-ahav2-inset-xl [&_a]:text-ahav2-text-primary [&_a]:underline"
        />
      )}
      {cards.length > 0 && (
        // Explicit list semantics preserve Safari's announcement with list-none styling.
        // eslint-disable-next-line jsx-a11y/no-redundant-roles
        <ul
          role="list"
          className={`m-0 grid list-none grid-cols-1 gap-(--ahav2-grid-gutter) p-0 ${dynamicCardGrid(layout)}`}
        >
          {cards.map((card) => (
            <li key={card.id} className="flex min-w-0">
              <DynamicCard
                card={card}
                layout={layout}
                isPageEditing={isPageEditing}
                onVideoRequest={onVideoRequest}
              />
            </li>
          ))}
        </ul>
      )}
      {isPageEditing && (!Cards?.length || cards.length !== Cards.length) && (
        <span className="is-empty-hint">
          Dynamic Card List: provide a source type and title for each card.
        </span>
      )}
    </section>
  );
}
