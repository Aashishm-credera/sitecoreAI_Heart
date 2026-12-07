'use client';

import {
  cloneElement,
  useRef,
  useState,
  type FocusEventHandler,
  type MouseEventHandler,
  type ReactNode,
} from 'react';
import { cn } from '@/design-system/lib/cn';
import { POPUP_MOTION } from '@/design-system/lib/motion';
import type {
  LinkDropdownHrefItem,
  LinkDropdownItem,
  LinkDropdownProps,
  LinkDropdownSlotItem,
} from './link-dropdown.props';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  type PopoverActions,
} from '@/design-system/ui/popover';

export type {
  LinkDropdownHrefItem,
  LinkDropdownItem,
  LinkDropdownProps,
  LinkDropdownSlotItem,
} from './link-dropdown.props';

const POSITION_GAP = 4;
const VIEWPORT_PADDING = 8;
const URL_SCHEME = /^[a-z][a-z\d+.-]*:/i;
const UNSAFE_URL_CHARACTERS = /[\u0000-\u001f\u007f\\]/;
const SAFE_LINK_PROTOCOLS = new Set(['http:', 'https:', 'mailto:', 'tel:']);
export const linkDropdownTriggerClassName = 'link-dropdown-trigger';
export const linkDropdownPopupClassName = 'link-dropdown-popup';
export const linkDropdownItemClassName = 'link-dropdown-item';

const triggerClassName = [
  linkDropdownTriggerClassName,
  'relative isolate inline-flex max-w-full min-h-(--aha-buttons-height-sm) items-center justify-center',
  'gap-(--aha-spacing-gap-sm) rounded-(--aha-radius-10) border-0 bg-transparent',
  'py-(--aha-buttons-padding-y-sm) px-(--aha-buttons-padding-x-flush)',
  'text-(--aha-text-default-secondary) text-label-xs text-center no-underline cursor-pointer select-none',
  'transition-colors duration-(--aha-transition-control-duration) ease-(--aha-transition-control-easing)',
  'hover:text-(--aha-surface-brand-brand-1-secondary-hover)',
  'active:text-(--aha-surface-brand-brand-1-secondary-hover)',
  'focus-visible:shadow-[0_0_0_var(--aha-space-4)_var(--aha-surface-default-primary)]',
  'focus-visible:outline-2 focus-visible:outline-offset-(--aha-space-4) focus-visible:outline-(--aha-border-focus)',
  'disabled:text-(--aha-foreground-default-disabled) disabled:cursor-not-allowed',
  'forced-colors:border forced-colors:focus-visible:outline-[Highlight]',
].join(' ');
// The 34ch cap matches the Figma trigger label width; no design token exists for it.
const triggerLabelClassName = 'link-dropdown-trigger-label min-w-0 max-w-[34ch] whitespace-normal';
const popupClassName = cn(
  linkDropdownPopupClassName,
  [
    'relative box-border max-w-[calc(100vw-2*var(--aha-space-8))]',
    'overflow-x-auto border border-(--aha-border-default-secondary) rounded-(--aha-radius-xl)',
    'bg-(--aha-surface-default-primary) py-(--aha-spacing-gap-md) px-(--aha-spacing-inset-md)',
    'text-(--aha-text-default-primary) outline-none',
    'shadow-aha-elevation-high-neutral',
    POPUP_MOTION,
  ].join(' ')
);
const listClassName = 'link-dropdown-list grid min-w-max m-0 p-0 gap-0 list-none';
const itemClassName = cn(
  linkDropdownItemClassName,
  [
    'group/link-dropdown-item relative isolate flex w-full min-w-max items-center overflow-clip',
    'rounded-(--aha-radius-lg) bg-(--aha-surface-default-primary) text-(--aha-text-default-primary)',
    'no-underline whitespace-nowrap transition-[color,background-color]',
    'duration-(--aha-transition-control-duration) ease-(--aha-transition-control-easing)',
    'hover:bg-(--aha-surface-default-primary-hover) focus-visible:z-10',
    'focus-visible:shadow-[0_0_0_var(--aha-space-4)_var(--aha-surface-default-primary)]',
    'focus-visible:outline-2 focus-visible:outline-offset-(--aha-space-4) focus-visible:outline-(--aha-border-focus)',
    'forced-colors:focus-visible:outline-[Highlight]',
  ].join(' ')
);
const itemContentClassName = [
  'link-dropdown-item-content flex flex-1 items-center min-w-0 overflow-clip',
  'rounded-(--aha-radius-sm) bg-(--aha-surface-default-primary)',
  'py-(--aha-spacing-inset-sm) ps-(--aha-space-8) pe-(--aha-spacing-inset-sm) text-body-sm',
  'transition-[color,background-color] duration-(--aha-transition-control-duration) ease-(--aha-transition-control-easing)',
  'group-hover/link-dropdown-item:bg-(--aha-surface-default-primary-hover)',
  'group-focus-visible/link-dropdown-item:bg-(--aha-surface-default-primary)',
].join(' ');

function isSlotItem(item: LinkDropdownItem): item is LinkDropdownSlotItem {
  return item.link !== undefined;
}

function getSafeHref(value: string) {
  if (!value || value.trim() !== value || UNSAFE_URL_CHARACTERS.test(value)) return null;
  if (value.startsWith('//')) return null;

  try {
    const parsed = new URL(value, 'https://relative.invalid');
    const isAbsolute = URL_SCHEME.test(value);
    if (isAbsolute && !SAFE_LINK_PROTOCOLS.has(parsed.protocol)) return null;
    if (!isAbsolute && parsed.origin !== 'https://relative.invalid') return null;
    return value;
  } catch {
    return null;
  }
}

function getLinkTarget(href: string, target?: LinkDropdownHrefItem['target']) {
  return /^https?:/i.test(href) && target === '_blank' ? '_blank' : undefined;
}

function getSecureRel(target?: string, rel?: string) {
  const values = new Set(rel?.split(/\s+/).filter(Boolean));
  if (target === '_blank') {
    values.add('noopener');
    values.add('noreferrer');
  }
  return values.size ? [...values].join(' ') : undefined;
}

function isRenderableItem(item: LinkDropdownItem) {
  return isSlotItem(item) || getSafeHref(item.href) !== null;
}

function ItemContent({ children }: { children: ReactNode }) {
  return <span className={itemContentClassName}>{children}</span>;
}

function HrefItem({ item, onNavigate }: { item: LinkDropdownHrefItem; onNavigate: () => void }) {
  const href = getSafeHref(item.href);
  if (!href) return null;

  const target = getLinkTarget(href, item.target);

  return (
    <a
      className={itemClassName}
      href={href}
      rel={getSecureRel(target, item.rel)}
      target={target}
      onClick={onNavigate}
    >
      <ItemContent>{item.label}</ItemContent>
    </a>
  );
}

function SlotItem({ item, onNavigate }: { item: LinkDropdownSlotItem; onNavigate: () => void }) {
  const providerOnClick = item.link.props.onClick;
  const handleClick: MouseEventHandler<HTMLAnchorElement> = (event) => {
    providerOnClick?.(event);
    onNavigate();
  };

  return cloneElement(
    item.link,
    {
      className: cn(item.link.props.className, itemClassName),
      onClick: handleClick,
      rel: getSecureRel(item.link.props.target, item.link.props.rel),
    },
    <ItemContent>{item.label}</ItemContent>
  );
}

export function LinkDropdownList({
  items,
  navigationLabel,
  onNavigate,
}: {
  items: readonly LinkDropdownItem[];
  navigationLabel: string;
  onNavigate: () => void;
}) {
  return (
    <nav aria-label={navigationLabel} className="link-dropdown-navigation">
      <ul className={listClassName}>
        {items.map((item) => (
          <li className="link-dropdown-list-item" key={item.id}>
            {isSlotItem(item) ? (
              <SlotItem item={item} onNavigate={onNavigate} />
            ) : (
              <HrefItem item={item} onNavigate={onNavigate} />
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function LinkDropdown({
  id,
  className,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  disabled = false,
  items,
  navigationLabel = 'Hidden breadcrumb pages',
  triggerLabel,
  trigger,
  matchTriggerWidth = false,
  sideOffset = POSITION_GAP,
  alignOffset = 0,
  collisionAvoidance = { side: 'flip', align: 'shift' },
  popupClassName: popupStyles,
}: LinkDropdownProps) {
  const renderableItems = items.filter(isRenderableItem);
  const hasItems = renderableItems.length > 0;
  const [internalOpen, setInternalOpen] = useState(defaultOpen && hasItems && !disabled);
  const open = controlledOpen ?? internalOpen;
  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };
  const actionsRef = useRef<PopoverActions>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const suppressRestoredFocusOpen = useRef(false);
  const handleTriggerFocus: FocusEventHandler<HTMLButtonElement> = (event) => {
    if (suppressRestoredFocusOpen.current) {
      suppressRestoredFocusOpen.current = false;
      return;
    }
    if (event.currentTarget.matches(':focus-visible')) setOpen(true);
  };

  return (
    <span id={id} className={cn('link-dropdown inline-flex', className)}>
      <Popover
        actionsRef={actionsRef}
        open={open && !disabled}
        onOpenChange={(nextOpen, eventDetails) => {
          suppressRestoredFocusOpen.current =
            !nextOpen &&
            ['escape-key', 'imperative-action'].includes(eventDetails.reason) &&
            document.activeElement !== triggerRef.current;
          setOpen(nextOpen);
        }}
      >
        <PopoverTrigger
          render={trigger}
          ref={triggerRef}
          aria-label={triggerLabel}
          className={trigger ? undefined : triggerClassName}
          delay={0}
          disabled={!hasItems || disabled}
          onFocus={trigger ? undefined : handleTriggerFocus}
          openOnHover={!trigger}
          type="button"
        >
          {trigger?.props.children ?? (
            <span data-slot="button-label" className={triggerLabelClassName}>
              <span aria-hidden="true">...</span>
            </span>
          )}
        </PopoverTrigger>
        <PopoverContent
          align="start"
          alignOffset={alignOffset}
          aria-label={navigationLabel}
          className={cn(
            popupClassName,
            matchTriggerWidth
              ? 'w-(--anchor-width) min-w-0 [&_.link-dropdown-list]:min-w-0 [&_.link-dropdown-item]:min-w-0 [&_.link-dropdown-item]:whitespace-normal [&_.link-dropdown-item-content]:wrap-anywhere'
              : // The 270px minimum matches the Figma popup width; no design token exists for it.
                'w-max min-w-[16.875rem]',
            popupStyles
          )}
          collisionAvoidance={collisionAvoidance}
          collisionPadding={VIEWPORT_PADDING}
          initialFocus={false}
          side="bottom"
          sideOffset={sideOffset}
          unstyled
        >
          <LinkDropdownList
            items={renderableItems}
            navigationLabel={navigationLabel}
            onNavigate={() => actionsRef.current?.close()}
          />
        </PopoverContent>
      </Popover>
    </span>
  );
}
