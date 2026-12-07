import type { UtilityNavigationFields } from '@/components/foundation/utility-navigation/utility-navigation';
import type { CompatibleDatasource, PlaceholderComponentProps } from '@/lib/component-props';

export type {
  DomainDropdownLinkFields,
  UtilityNavigationFields,
} from '@/components/foundation/utility-navigation/utility-navigation';

export interface UtilityNavigationProps extends PlaceholderComponentProps {
  fields?: CompatibleDatasource<UtilityNavigationFields>;
}
