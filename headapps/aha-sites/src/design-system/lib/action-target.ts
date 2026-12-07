import type { ActionTarget } from '@/design-system/atoms/BaseActionLink';
import { isSafeButtonHref } from '@/design-system/atoms/BaseButton/link-utils';

/** Validate resolved actions before handing them to the existing link/modal control. */
export function safeActionTarget(link?: ActionTarget): ActionTarget | undefined {
  if (!link) return undefined;
  if ('modalId' in link) return link.modalId.trim() ? link : undefined;
  if (!isSafeButtonHref(link.href)) return undefined;
  const target = link.target?.trim();
  return {
    ...link,
    href: link.href.trim(),
    target: target?.toLowerCase() === '_blank' ? '_blank' : target,
  };
}

/** Media must be a relative or HTTP(S) URL, never a telephone, email or executable URL. */
export function isSafeMediaSource(src?: string): src is string {
  return Boolean(
    src &&
    isSafeButtonHref(src) &&
    /^https?:$/.test(new URL(src, 'https://internal.invalid').protocol)
  );
}
