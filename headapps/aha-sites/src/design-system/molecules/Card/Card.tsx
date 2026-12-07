import { useId, type ReactNode } from 'react';
import { BaseActionLink, type ActionTarget } from '@/design-system/atoms/BaseActionLink';
import { AhaIcon } from '@/design-system/design/icons';
import { cardSurface, type CardColorway } from './card-surface';

export interface CardProps {
  title: ReactNode;
  description?: ReactNode;
  /** An `<img>` cropped to fill the 4:3 media slot. Keep its authored alt text. */
  image?: ReactNode;
  /** Without a link the card is informational: not focusable, on its Card Fill Color. */
  link?: ActionTarget;
  /** Shows the external link marker on the media. */
  isExternal?: boolean;
  /** Surface of an informational card. A linked card keeps its gradient. */
  colorway?: CardColorway;
  id?: string;
  className?: string;
}

// `component` + `data-class-change` let Page Builder swap the Card Fill Color class live.
const LAYOUT =
  'component relative isolate flex w-full flex-col gap-ahav2-layout-card-media-gap overflow-hidden rounded-ahav2-lg p-ahav2-container-standard text-pretty';

// The transparent outline only shows in forced-colors mode, where box-shadow focus rings vanish.
const INTERACTIVE =
  'bg-[linear-gradient(180deg,var(--color-ahav2-card-bg-gradient-start)_65%,var(--color-ahav2-card-bg-gradient-end)_88%)] shadow-ahav2-card-inner transition-shadow duration-(--aha-transition-component-duration) ease-(--aha-transition-component-easing) hover:shadow-ahav2-card-hover focus-visible:shadow-ahav2-card-focus focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-transparent motion-reduce:transition-none';

function ExternalMarker({ className }: { className: string }) {
  return (
    <span
      className={`flex rounded-ahav2-sm border border-ahav2-label-border-subtle bg-ahav2-label-bg-white p-ahav2-inset-xs ${className}`}
    >
      <AhaIcon
        name="interface/general/link-external-01"
        aria-hidden
        className="size-(--ahav2-scale-12) text-ahav2-icon-primary"
      />
    </span>
  );
}

/**
 * Card, Default variant (Figma "Card - Simple"): optional 4:3 media above a title and body. With a
 * link the whole card is one control whose accessible name is the title; without one it is
 * informational and takes its surface from Card Fill Color.
 */
export function Card({
  title,
  description,
  image,
  link,
  isExternal = false,
  colorway = 'gray',
  id,
  className = '',
}: CardProps) {
  const titleId = useId();
  const descriptionId = useId();
  const showMarker = Boolean(link) && isExternal;

  const content = (
    <>
      {image && (
        <span className="relative block aspect-ahav2-4-3 w-full overflow-hidden rounded-ahav2-lg bg-ahav2-surface-media-placeholder [&_img]:size-full [&_img]:object-cover">
          {image}
          {showMarker && (
            <ExternalMarker className="absolute top-ahav2-inset-xs left-ahav2-inset-xs" />
          )}
        </span>
      )}
      {showMarker && !image && <ExternalMarker className="self-start" />}
      <span className="flex flex-col gap-ahav2-stack-xs text-ahav2-text-primary">
        <span id={titleId} className="text-ahav2-header-sm">
          {title}
        </span>
        {description && (
          <span id={descriptionId} className="text-ahav2-body-md">
            {description}
          </span>
        )}
      </span>
    </>
  );

  if (!link) {
    return (
      <div id={id} className={`${LAYOUT} ${cardSurface(colorway)} ${className}`} data-class-change>
        {content}
      </div>
    );
  }

  return (
    <BaseActionLink
      id={id}
      link={link}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      className={`${LAYOUT} ${INTERACTIVE} ${className}`}
      data-class-change
    >
      {content}
    </BaseActionLink>
  );
}
