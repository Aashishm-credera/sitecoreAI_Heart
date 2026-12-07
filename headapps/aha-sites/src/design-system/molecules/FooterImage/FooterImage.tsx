import { BaseImage } from '@/design-system/atoms/BaseImage';
import { BaseActionLink } from '@/design-system/atoms/BaseActionLink';
import { safeActionTarget } from '@/design-system/lib/action-target';
import { FOCUS_RING } from '@/design-system/lib/focus-ring';
import { cn } from '@/design-system/lib/cn';
import type { FooterImageProps } from './footer-image.props';

/** Adds an optional action through BaseImage's image slot, leaving captions outside it. */
export function FooterImage({ image, link, linkLabel, className, ...props }: FooterImageProps) {
  const action = image && linkLabel?.trim() ? safeActionTarget(link) : undefined;
  return (
    <BaseImage
      {...props}
      className={cn('[&>div:has(:focus-visible)]:overflow-visible', className)}
      image={
        action ? (
          <BaseActionLink
            link={action}
            aria-label={linkLabel}
            className={`${props.aspectRatio ? 'absolute inset-0' : 'block'} rounded-aha-radius-2xs hover:opacity-80 active:opacity-80 ${FOCUS_RING}`}
          >
            {image}
          </BaseActionLink>
        ) : (
          image
        )
      }
    />
  );
}
