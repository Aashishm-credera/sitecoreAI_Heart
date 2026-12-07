import type { ReactNode } from 'react';
import type { ActionTarget } from '@/design-system/atoms/BaseActionLink';

/** A Dropdown item (12): one site in the AHA ecosystem. Numbers are Figma's callouts. */
export interface DomainDropdownItem {
  id: string;
  /** Domain title (7). It alone names the item for screen readers. */
  title: ReactNode;
  /** Domain description (9), read after the title. */
  description?: ReactNode;
  /**
   * Domain URL (8): the target URL, or the Cross-Domain Overlay Modal (#241000), as the author
   * set it. The domain shown under the title is this URL's host.
   */
  link: ActionTarget;
}

export interface DomainDropdownProps {
  id?: string;
  className?: string;
  /** The trigger's text, American Heart Sites (1), set by the Utility Navigation (#242380). */
  label: ReactNode;
  /** Dropdown disclaimer (6). Read as the panel's description; never takes focus. */
  disclaimer?: ReactNode;
  items: DomainDropdownItem[];
  /** Controlled open state, for a bar that coordinates its dropdowns and overlay. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * Page Builder: the panel stays in the bar instead of a portal, so its fields can be edited,
   * and each site is a plain row. Pass each site's editable link as its `title`.
   */
  isEditing?: boolean;
}
