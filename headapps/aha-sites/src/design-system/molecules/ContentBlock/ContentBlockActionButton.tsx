'use client';

import { Text } from '@sitecore-content-sdk/nextjs';
import { Button, ButtonAction } from '@/design-system/atoms/BaseButton';
import type { ButtonVariant } from '@/design-system/atoms/BaseButton/button-variants';
import { isSafeButtonHref } from '@/design-system/atoms/BaseButton/link-utils';
import type { ContentBlockAction } from './default.props';

/**
 * Published actions need a label and, for a link, a safe destination. In Page Builder an
 * incomplete link stays so the author can fill it in.
 */
export const isVisibleAction = (
  { label, linkField, editingPlaceholder }: ContentBlockAction,
  isEditing: boolean
): boolean =>
  Boolean(
    (isEditing && linkField && editingPlaceholder) ||
    (linkField
      ? String(linkField.value?.text ?? '').trim() && isSafeButtonHref(linkField.value?.href ?? '')
      : String(label.value ?? '').trim())
  );

interface ContentBlockActionButtonProps {
  action: ContentBlockAction;
  variant: ButtonVariant;
  /** The variant's button presentation. */
  className: string;
  isEditing: boolean;
}

/**
 * A link action renders the SDK Link through Button, which keeps the field's editing metadata so
 * Page Builder edits its text and destination inline. Classes are joined, not run through cn():
 * tailwind-merge reads the label typography and text colour as one utility and drops one.
 */
export function ContentBlockActionButton({
  action: { id, label, linkField, editingPlaceholder, className: actionClass, ...action },
  variant,
  className,
  isEditing,
}: ContentBlockActionButtonProps) {
  const iconStyles = [action.icon && 'button-icon-right', action.styles].filter(Boolean).join(' ');
  const classes = [className, actionClass].filter(Boolean).join(' ');

  if (linkField) {
    return (
      <Button
        linkField={linkField}
        variant={variant}
        icon={action.icon}
        // Not disabled while editing: aria-disabled turns off pointer events, which would stop
        // Page Builder from editing the link.
        disabled={action.disabled}
        editingPlaceholder={isEditing ? editingPlaceholder : undefined}
        styles={[iconStyles, classes].filter(Boolean).join(' ')}
      />
    );
  }

  return (
    <ButtonAction
      {...action}
      id={id}
      type="button"
      variant={variant}
      styles={iconStyles}
      disabled={isEditing || action.disabled}
      className={classes}
    >
      <Text field={label} tag="span" className="min-w-0 wrap-anywhere" />
    </ButtonAction>
  );
}
