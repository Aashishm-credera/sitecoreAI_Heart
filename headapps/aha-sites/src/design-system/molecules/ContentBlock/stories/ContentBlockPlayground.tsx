import type { ImageField } from '@sitecore-content-sdk/nextjs';
import { sanitizeDescriptionHtml } from '@/components/foundation/rich-text/description-field';
import { ContentBlock, mapContentBlockFields } from '..';

export interface ContentBlockPlaygroundProps {
  heading: string;
  description: string;
  image?: ImageField;
  ctaLabel: string;
  ctaURL: string;
}

/** Controls are untrusted input; use the application's existing sanitizer before rendering. */
export function ContentBlockPlayground({
  heading,
  description,
  image,
  ctaLabel,
  ctaURL,
}: ContentBlockPlaygroundProps) {
  return (
    <ContentBlock
      {...mapContentBlockFields(
        {
          Heading: { value: heading },
          Description: { value: description },
          Image: image,
          CTA: { value: { text: ctaLabel, href: ctaURL } },
        },
        sanitizeDescriptionHtml
      )}
    />
  );
}
