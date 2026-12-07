import type { ReactNode } from 'react';
import { AhaIcon, type IconName } from '@/design-system/design/icons';
import { cardSurface, type CardColorway } from './card-surface';

export interface IconCardProps {
  title: ReactNode;
  description?: ReactNode;
  /** A pictorial icon from the registry. Decorative, so screen readers skip it. */
  icon?: IconName | null;
  colorway?: CardColorway;
  id?: string;
  className?: string;
}

/**
 * Card, Icon Card variant: a pictorial icon above a title and body, for unordered points that need
 * no action. Never a link, so it is never focusable.
 */
export function IconCard({
  title,
  description,
  icon,
  colorway = 'gray',
  id,
  className = '',
}: IconCardProps) {
  return (
    <div
      id={id}
      // `component` + `data-class-change` let Page Builder swap the Card Fill Color class live.
      className={`component flex w-full flex-col gap-ahav2-stack-2xl overflow-hidden rounded-ahav2-lg border border-ahav2-border-subtle p-ahav2-container-feature text-pretty ${cardSurface(colorway)} ${className}`}
      data-class-change
    >
      {icon && (
        <AhaIcon
          name={icon}
          aria-hidden
          className="size-(--ahav2-scale-60) text-ahav2-icon-pictorial-blue md:size-(--ahav2-scale-80)"
        />
      )}
      <div className="flex flex-col gap-ahav2-stack-xs text-ahav2-text-primary">
        <p className="m-0 text-ahav2-header-sm">{title}</p>
        {description && <p className="m-0 text-ahav2-body-md">{description}</p>}
      </div>
    </div>
  );
}
