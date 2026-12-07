import type { ReactNode } from 'react';
import { BaseActionLink, type ActionTarget } from '@/design-system/atoms/BaseActionLink';
import { FOCUS_RING } from '@/design-system/lib/focus-ring';

/** Fields of the Card datasource template. */
export interface HeroCardProps {
  title: ReactNode;
  description?: ReactNode;
  /** The Adaptive Image: an `<img>` cropped to fill the card. Keep its authored alt text. */
  image: ReactNode;
  /**
   * The colour the photo darkens towards. Adaptive Color samples it from the image; until that
   * lands, pass the sampled colour or keep the neutral default.
   */
  tint?: string;
  link: ActionTarget;
  id?: string;
  className?: string;
}

/**
 * Figma's Adaptive Color "Portrait A": the lower 80% of the photo darkens towards one colour on
 * a shared five-stop curve with a 90% peak.
 */
const tintGradient = (tint: string) =>
  `linear-gradient(180deg, transparent, color-mix(in srgb, ${tint} 13.5%, transparent) 20%, color-mix(in srgb, ${tint} 72%, transparent) 40%, color-mix(in srgb, ${tint} 90%, transparent) 80%)`;

/**
 * Hero Card: a photo card that is one link, on the Surfaces / Large material. The
 * shape reads `--card-aspect-ratio` and `--card-max-width`, so a container such as the Global
 * Navigation drawer can reshape it without a variant of its own.
 */
export function HeroCard({
  title,
  description,
  image,
  tint = 'var(--aha-text-default-primary)',
  link,
  id,
  className = '',
}: HeroCardProps) {
  return (
    <BaseActionLink
      id={id}
      link={link}
      // `component` + `data-class-change` let Page Builder swap style classes live.
      className={`component relative isolate flex aspect-[var(--card-aspect-ratio,269/299)] w-full max-w-[var(--card-max-width,none)] flex-col justify-end overflow-hidden rounded-(--aha-radius-xl) shadow-aha-elevation-high-neutral transition-transform duration-(--aha-transition-component-duration) ease-(--aha-transition-component-easing) hover:scale-[var(--aha-transform-hover-scale)] motion-reduce:hover:scale-100 ${FOCUS_RING} ${className}`}
      data-class-change
    >
      <span className="absolute inset-0 -z-1 [&_img]:size-full [&_img]:object-cover">{image}</span>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-1/5 bottom-0 -z-1"
        style={{ backgroundImage: tintGradient(tint) }}
      />
      <span className="flex flex-col gap-(--aha-spacing-gap-xs) pt-(--aha-spacing-inset-md) pr-(--aha-spacing-inset-xl) pb-(--aha-spacing-inset-lg) pl-(--aha-spacing-inset-lg) text-pretty">
        <span className="text-heading-xs text-aha-text-inverse-primary">{title}</span>
        {description && (
          <span className="text-body-sm text-aha-text-inverse-secondary">{description}</span>
        )}
      </span>
    </BaseActionLink>
  );
}
