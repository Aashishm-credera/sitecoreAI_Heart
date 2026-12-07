'use client';

import { LinkDropdown } from '@/design-system/molecules/LinkDropdown';
import type { BreadcrumbOverflowProps } from './breadcrumb-overflow.props';

export type { BreadcrumbOverflowItem } from './breadcrumb-overflow.props';

export function BreadcrumbOverflow({ items }: BreadcrumbOverflowProps) {
  return (
    <LinkDropdown
      className={[
        // Override only the breadcrumb trigger; the shared dropdown owns its popup.
        '[&_.link-dropdown-trigger]:min-h-(--aha-space-32) [&_.link-dropdown-trigger]:min-w-(--aha-space-32)',
        '[&_.link-dropdown-trigger]:rounded-(--aha-radius-lg)',
        '[&_.link-dropdown-trigger]:py-(--aha-spacing-inset-xs) [&_.link-dropdown-trigger]:px-(--aha-spacing-inset-sm)',
        '[&_.link-dropdown-trigger]:text-(--aha-text-default-quaternary)',
        '[&_.link-dropdown-trigger-label]:text-(--aha-color-neutral-500)',
        '[&_.link-dropdown-trigger]:text-body-xs',
        '[&_.link-dropdown-trigger:hover]:bg-(--aha-surface-default-primary-hover)',
        '[&_.link-dropdown-trigger:hover]:text-(--aha-text-default-quaternary)',
        '[&_.link-dropdown-trigger:active]:bg-(--aha-surface-default-primary-hover)',
        '[&_.link-dropdown-trigger:active]:text-(--aha-text-default-quaternary)',
        '[&_.link-dropdown-trigger:focus-visible]:bg-(--aha-surface-default-primary-hover)',
        '[&_.link-dropdown-trigger:focus-visible]:text-(--aha-text-default-quaternary)',
        '[&_.link-dropdown-trigger:focus-visible]:shadow-[0_0_0_2px_var(--aha-surface-default-primary)]',
        '[&_.link-dropdown-trigger:focus-visible]:outline-2 [&_.link-dropdown-trigger:focus-visible]:outline-offset-2',
        '[&_.link-dropdown-trigger:focus-visible]:outline-(--aha-border-focus)',
        'forced-colors:[&_.link-dropdown-trigger:focus-visible]:outline-[Highlight]',
      ].join(' ')}
      items={items}
      navigationLabel="Hidden breadcrumb pages"
      triggerLabel="Show hidden breadcrumb pages"
    />
  );
}
