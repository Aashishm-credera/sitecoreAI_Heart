import { AhaIcon } from './AhaIcon';
import { resolveIconName } from './registry';
import type { AhaIconProps, IconName } from './types';

export type SitecoreIconProps = Omit<AhaIconProps, 'name'> & {
  /** Untrusted value supplied by an XM Cloud field or rendering parameter. */
  name?: string | null;
  fallback?: IconName | null;
};

export function SitecoreIcon({
  name,
  fallback = 'interface/general/placeholder',
  ...props
}: SitecoreIconProps) {
  const approvedName = resolveIconName(name, fallback);
  return approvedName ? <AhaIcon name={approvedName} {...props} /> : null;
}
