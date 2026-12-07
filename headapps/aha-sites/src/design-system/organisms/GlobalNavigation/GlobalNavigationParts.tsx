'use client';

import { ButtonAction } from '@/design-system/atoms/BaseButton';
import { cn } from '@/design-system/lib/cn';
import { useGlobalNavigation } from './global-navigation-context';

/**
 * Back (15), compact only. Takes focus whenever its level appears (see GlobalNavigation), so it is
 * described by that level's title: a screen reader hears where it is, not only "Back".
 */
export function GlobalNavigationBack({
  target,
  describedBy,
}: {
  target: string;
  /** The id of the title of the level Back sits in. */
  describedBy?: string;
}) {
  const { labels, back } = useGlobalNavigation();

  return (
    <ButtonAction
      variant="tertiary"
      icon="interface/arrows/arrow-left"
      data-nav-back={target}
      aria-label={labels.backLabel}
      aria-describedby={describedBy}
      onClick={back}
      className="self-start lg:hidden"
    >
      {labels.back}
    </ButtonAction>
  );
}

export function GlobalNavigationDivider({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn('block h-px w-full shrink-0 bg-aha-border-default-tertiary', className)}
    />
  );
}
