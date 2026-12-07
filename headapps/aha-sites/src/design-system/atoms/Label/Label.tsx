import type { ComponentProps, ReactNode } from 'react';
import { SitecoreIcon } from '@/design-system/design/icons';
import { cn } from '@/design-system/lib/cn';

export const LABEL_VARIANTS = [
  'neutral',
  'brand',
  'success',
  'warning',
  'error',
  'slate',
  'sky',
  'indigo',
  'purple',
  'blue',
  'pink',
  'orange',
  'green',
  'white',
] as const;

export type LabelVariant = (typeof LABEL_VARIANTS)[number];

export const isLabelVariant = (value: unknown): value is LabelVariant =>
  typeof value === 'string' && LABEL_VARIANTS.some((variant) => variant === value);

export interface LabelProps extends Omit<ComponentProps<'span'>, 'children'> {
  children: ReactNode;
  icon?: string | null;
  iconPosition?: 'none' | 'left' | 'right';
  variant?: LabelVariant;
}

const VARIANT_CLASSES: Record<LabelVariant, string> = {
  neutral: 'bg-(--aha-surface-default-secondary) text-(--badge-foreground-neutral)',
  brand: 'bg-(--badge-surface-brand) text-(--badge-foreground-brand)',
  success: 'bg-(--aha-feedback-success-bg-primary) text-(--badge-foreground-success)',
  warning: 'bg-(--aha-feedback-warning-bg-primary) text-(--badge-foreground-warning)',
  error: 'bg-(--aha-feedback-error-bg-primary) text-(--badge-foreground-error)',
  slate: 'bg-(--aha-color-palette-gray-blue-50) text-(--badge-foreground-slate)',
  sky: 'bg-(--aha-color-palette-blue-light-50) text-(--badge-foreground-sky)',
  indigo: 'bg-(--aha-color-palette-indigo-50) text-(--badge-foreground-indigo)',
  purple: 'bg-(--aha-color-palette-purple-50) text-(--badge-foreground-purple)',
  blue: 'bg-(--aha-color-palette-blue-50) text-(--badge-foreground-blue)',
  pink: 'bg-(--aha-color-palette-pink-50) text-(--badge-foreground-pink)',
  orange: 'bg-(--aha-color-palette-orange-50) text-(--badge-foreground-orange)',
  green: 'bg-(--aha-accent-surface-green) text-(--aha-accent-foreground-green)',
  white: 'bg-(--aha-surface-default-primary) text-(--badge-foreground-neutral)',
};

const ICON_POSITION_CLASSES: Record<'left' | 'right', { root: string; icon: string }> = {
  left: { root: 'ps-(--aha-spacing-inset-sm) pe-(--aha-spacing-inset-md)', icon: 'order-first' },
  right: { root: 'ps-(--aha-spacing-inset-md) pe-(--aha-spacing-inset-sm)', icon: 'order-last' },
};

/**
 * A rendering's Label Icon Position style (`label-icon-left` / `label-icon-right`) on an
 * ancestor overrides `iconPosition`. It is CSS, not a prop, so Pages can swap the style class
 * on the rendering root (`component` + `data-class-change`) and the icon moves without a re-render.
 * The ancestor selector also outranks the single-class defaults above.
 */
const ICON_POSITION_OVERRIDE_CLASSES = {
  root: '[.label-icon-left_&]:ps-(--aha-spacing-inset-sm) [.label-icon-left_&]:pe-(--aha-spacing-inset-md) [.label-icon-right_&]:ps-(--aha-spacing-inset-md) [.label-icon-right_&]:pe-(--aha-spacing-inset-sm)',
  icon: '[.label-icon-left_&]:order-first [.label-icon-right_&]:order-last',
};

export function Label({
  children,
  icon,
  iconPosition = 'none',
  variant = 'neutral',
  className,
  ...props
}: LabelProps) {
  const positionClasses =
    icon && iconPosition !== 'none' ? ICON_POSITION_CLASSES[iconPosition] : null;
  // The icon always comes first in the DOM; CSS order places it. It is aria-hidden,
  // so the visual move does not change the reading order.
  const labelIcon =
    icon && positionClasses ? (
      <SitecoreIcon
        name={icon}
        size="sm"
        aria-hidden="true"
        className={cn(positionClasses.icon, ICON_POSITION_OVERRIDE_CLASSES.icon)}
      />
    ) : null;
  const paddingClasses = positionClasses
    ? cn(positionClasses.root, ICON_POSITION_OVERRIDE_CLASSES.root)
    : 'px-(--aha-spacing-inset-sm)';

  return (
    <span
      className={cn(
        'inline-flex min-h-(--aha-size-xs) min-w-0 max-w-full items-center gap-(--aha-spacing-gap-sm) whitespace-normal rounded-(--aha-radius-md) py-(--aha-spacing-inset-xs) font-(family-name:--aha-font-family-body) text-(length:--aha-font-size-text-sm) leading-(--aha-font-line-height-text-sm) font-medium',
        paddingClasses,
        VARIANT_CLASSES[variant],
        className
      )}
      {...props}
    >
      {labelIcon}
      <span className="min-w-0 wrap-anywhere whitespace-normal">{children}</span>
    </span>
  );
}
