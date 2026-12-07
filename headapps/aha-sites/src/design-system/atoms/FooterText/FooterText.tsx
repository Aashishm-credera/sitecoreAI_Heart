import { DescriptionText } from '@/design-system/atoms/DescriptionText';
import { cn } from '@/design-system/lib/cn';
import type { FooterTextProps } from './footer-text.props';

/** Compact legal copy composed from the existing rich-text presentation. */
export function FooterText({
  sanitizeDescription,
  DescriptionField,
  className,
  ...props
}: FooterTextProps) {
  return (
    <DescriptionText
      {...props}
      className={cn(
        '[&]:text-body-xs text-aha-text-default-quaternary [&_p+p]:mt-0 text-pretty',
        className
      )}
      DescriptionField={
        DescriptionField
          ? {
              ...DescriptionField,
              value: sanitizeDescription(DescriptionField.value ?? ''),
            }
          : undefined
      }
    />
  );
}
