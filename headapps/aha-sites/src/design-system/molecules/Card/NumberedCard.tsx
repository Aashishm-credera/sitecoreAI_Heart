import type { ReactNode } from 'react';
import { cardSurface, markerSurface, type CardColorway } from './card-surface';

export interface NumberedCardProps {
  /** Its place in the sequence. The Card List counts it; authors never type it. */
  number: number;
  title: ReactNode;
  description?: ReactNode;
  colorway?: CardColorway;
  id?: string;
  className?: string;
}

/**
 * Card, Numbered Card design: a step in an ordered sequence, its number in a circle above a title
 * and body. Never a link. The number is real text, so screen readers read it with the step.
 */
export function NumberedCard({
  number,
  title,
  description,
  colorway = 'gray',
  id,
  className = '',
}: NumberedCardProps) {
  return (
    <div
      id={id}
      // `component` + `data-class-change` let Page Builder swap the Card Fill Color class live.
      className={`component flex w-full flex-col gap-ahav2-stack-2xl overflow-hidden rounded-ahav2-lg border border-ahav2-border-subtle p-ahav2-container-feature text-pretty ${cardSurface(colorway)} ${className}`}
      data-class-change
    >
      <span
        className={`flex size-(--ahav2-scale-60) shrink-0 items-center justify-center rounded-ahav2-full text-ahav2-header-lg text-ahav2-text-primary md:size-(--ahav2-scale-80) ${markerSurface(colorway)}`}
      >
        {number}
      </span>
      <div className="flex flex-col gap-ahav2-stack-xs text-ahav2-text-primary">
        <p className="m-0 text-ahav2-header-sm">{title}</p>
        {description && <p className="m-0 text-ahav2-body-md">{description}</p>}
      </div>
    </div>
  );
}
