import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ComponentProps,
  ReactElement,
  ReactNode,
} from 'react';
import type { PopoverContent } from '@/design-system/ui/popover';

type SuppliedLinkProps = Pick<
  AnchorHTMLAttributes<HTMLAnchorElement>,
  'children' | 'className' | 'onClick' | 'rel' | 'target'
>;

export type LinkDropdownHrefItem = {
  id: string;
  label: ReactNode;
  href: string;
  link?: never;
  rel?: string;
  target?: '_blank' | '_self';
};

export type LinkDropdownSlotItem = {
  id: string;
  label: ReactNode;
  href?: never;
  link: ReactElement<SuppliedLinkProps>;
  rel?: never;
  target?: never;
};

export type LinkDropdownItem = LinkDropdownHrefItem | LinkDropdownSlotItem;

export type LinkDropdownProps = {
  id?: string;
  className?: string;
  defaultOpen?: boolean;
  /** Optional controlled state for a parent navigation and its overlay. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  items: readonly LinkDropdownItem[];
  navigationLabel?: string;
  triggerLabel: string;
  /** Replaces the breadcrumb control with a native action button. */
  trigger?: ReactElement<ButtonHTMLAttributes<HTMLButtonElement>>;
  /** Sizes the popup to its trigger and wraps option labels to fit. */
  matchTriggerWidth?: boolean;
  /** Gap in pixels between the trigger and popup. */
  sideOffset?: ComponentProps<typeof PopoverContent>['sideOffset'];
  /** Offset from the trigger's leading edge, e.g. to align with its text after an icon. */
  alignOffset?: ComponentProps<typeof PopoverContent>['alignOffset'];
  /** Keep the popup below its trigger or allow it to flip when space is limited. */
  collisionAvoidance?: ComponentProps<typeof PopoverContent>['collisionAvoidance'];
  popupClassName?: string;
  disabled?: boolean;
};
