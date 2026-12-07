import type { LanguageSwitcherRenderingFields } from '@/components/foundation/language/language-switcher';
import type { ComponentProps } from '@/lib/component-props';

export type {
  GraphQLValueField,
  LanguageOptionFields,
  LanguageSwitcherFields,
  LanguageSwitcherPage,
  LanguageSwitcherRenderingFields,
  PageLanguageVersion,
} from '@/components/foundation/language/language-switcher';

export interface LanguageSwitcherProps extends ComponentProps {
  /** The Component GraphQL Query result: the datasource and the current page's versions. */
  fields?: LanguageSwitcherRenderingFields;
}
