import type { DescriptionTextProps } from '@/design-system/atoms/DescriptionText';

export interface FooterTextProps extends DescriptionTextProps {
  sanitizeDescription: (html: string) => string;
}
