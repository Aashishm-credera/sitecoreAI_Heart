import type { JSX } from 'react';
import { Text } from '@sitecore-content-sdk/nextjs';
import { DescriptionText } from '@/design-system/atoms/DescriptionText';
import { SubHeadingText } from '@/design-system/atoms/SubHeadingText';
import { cn } from '@/design-system/lib/cn';
import { AccordionCardContent, AccordionCardItem, AccordionCardTrigger } from './AccordionCard';
import { AccordionRoot } from './AccordionRoot';
import type { AccordionProps } from './accordion.props';

// The expanded item owns the question-to-answer gap; the editable answer adds no top padding.
const answerClassName =
  'box-border flex flex-col items-start justify-center gap-(--aha-spacing-gap-md) self-stretch pr-(--aha-spacing-inset-4xl) pb-(--aha-spacing-inset-sm) [&>:where(p,ul,ol)+:where(p,ul,ol)]:[margin-block-start:0] [color:var(--aha-text-default-secondary)]';

export function Accordion({
  id,
  className,
  title,
  items,
  defaultOpen,
  isEditing = false,
}: AccordionProps): JSX.Element | null {
  if (!isEditing && items.length === 0) return null;

  // The title is the h3 (#240392); the questions sit one level below it.
  const hasTitle = Boolean(title && (isEditing || title.value?.trim()));
  const headingLevel = hasTitle ? 4 : 3;

  return (
    <div
      id={id}
      className={cn(
        'component accordion w-full min-w-0 max-w-[375px] md:max-w-[492px] lg:max-w-[756px] xl:max-w-[924px]',
        className
      )}
    >
      {hasTitle && (
        <SubHeadingText
          SubHeadingField={title}
          isEditing={isEditing}
          className="pb-(--aha-spacing-inset-md)!"
        />
      )}
      <AccordionRoot
        anchors={items.map((item) => item.anchor)}
        defaultOpen={defaultOpen}
        isEditing={isEditing}
      >
        {items.map((item) => (
          <AccordionCardItem
            key={item.anchor}
            id={item.anchor}
            value={item.anchor}
            className="flex flex-col items-start justify-center data-open:items-center data-open:gap-(--aha-spacing-gap-md)"
          >
            {/* Base UI only sets aria-controls while open; the panel is always in the DOM, so
                reference it in both states. */}
            <AccordionCardTrigger
              headingLevel={headingLevel}
              headerClassName="w-full"
              aria-controls={`${item.anchor}-answer`}
            >
              <Text field={item.question} />
            </AccordionCardTrigger>
            {/* Closed answers stay in the DOM for find-in-page and search, but are hidden, so
                their links never take keyboard focus. */}
            <AccordionCardContent
              id={`${item.anchor}-answer`}
              hiddenUntilFound={!isEditing}
              className="self-stretch"
            >
              {/* Keep both inset layers inside the folding panel so closed items take no space. */}
              <div className="px-(--aha-spacing-inset-md) pb-(--aha-spacing-inset-lg)">
                <DescriptionText
                  DescriptionField={item.answer}
                  size="s"
                  isEditing={isEditing}
                  className={answerClassName}
                />
              </div>
            </AccordionCardContent>
          </AccordionCardItem>
        ))}
      </AccordionRoot>
    </div>
  );
}
