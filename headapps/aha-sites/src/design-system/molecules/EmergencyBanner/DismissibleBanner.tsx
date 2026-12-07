'use client';

import { useState, type ReactNode } from 'react';
import { ButtonAction } from '@/design-system/atoms/BaseButton';
import { cn } from '@/design-system/lib/cn';

export interface DismissibleBannerProps {
  id?: string;
  className?: string;
  /** Visible text of the dismiss button. No label, no button. */
  dismissLabel?: string;
  showDismissButton?: boolean;
  /** Page Builder keeps the banner on screen so authors can still edit it. */
  isPageEditing?: boolean;
  children: ReactNode;
}

/** Banner shell that the visitor can close for the current page view. */
export function DismissibleBanner({
  id,
  className,
  dismissLabel,
  showDismissButton = true,
  isPageEditing = false,
  children,
}: DismissibleBannerProps) {
  const [isDismissed, setIsDismissed] = useState(false);

  if (isDismissed) return null;

  const label = dismissLabel?.trim();

  return (
    <section id={id} className={cn('flex w-full items-start gap-aha-spacing-gap-lg', className)}>
      {children}
      {showDismissButton && label && (
        <ButtonAction
          variant="tertiary"
          className="shrink-0"
          onClick={() => {
            if (!isPageEditing) setIsDismissed(true);
          }}
        >
          {label}
        </ButtonAction>
      )}
    </section>
  );
}
