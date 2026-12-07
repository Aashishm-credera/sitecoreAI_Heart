import type { ReactNode } from 'react';

/**
 * Stands in for whatever an author actually drops into a layout. Intentionally loud: the point of
 * the layout stories is to see cell boundaries, gutters and spans.
 */
export function DemoBlock({ children = 'Content' }: { children?: ReactNode }) {
  return (
    <div className="flex min-h-24 items-center justify-center rounded-aha-radius-md border border-(--aha-border-default-secondary) bg-aha-surface-default-secondary p-aha-spacing-inset-md text-center text-aha-text-default-secondary">
      {children}
    </div>
  );
}
