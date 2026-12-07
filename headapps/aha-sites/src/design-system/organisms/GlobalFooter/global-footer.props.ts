import type { ComponentProps, ReactNode } from 'react';
import type { Field, ImageField } from '@sitecore-content-sdk/nextjs';
import type { ActionTarget } from '@/design-system/atoms/BaseActionLink';

export type FooterReadingNavigationProps = Pick<FooterUIProps, 'navigationLabel' | 'isEditing'> & {
  children: ReactNode;
};

export interface FooterContactItem {
  id: string;
  kind: 'detail' | 'action' | 'other';
  content: ReactNode;
}

export interface FooterContactContentProps {
  items: FooterContactItem[];
}

/** Presentation contract shared with the existing Navigation/GlobalFooter rendering adapter. */
export interface FooterUIProps extends Omit<ComponentProps<'div'>, 'children'> {
  LogoField?: ImageField;
  /** Multi-line Text; inline-editable and keeps line breaks. */
  DescriptionField?: Field<string>;
  /** footer-col1 through footer-col4, preserving empty positions. */
  TopColumns?: ReactNode[];
  /** footer-row1 and footer-row2 in display order. */
  BottomRows?: ReactNode[];
  isEditing?: boolean;
  /** Optional authored invisible h2 and accessibility labels. */
  heading?: Field<string>;
  navigationLabel?: string;
  logoLabel?: string;
  /** Optional same-tab homepage destination. */
  homeLink?: ActionTarget;
  /** Layout.tsx owns the landmark; standalone examples can opt into footer. */
  as?: 'div' | 'footer';
}
