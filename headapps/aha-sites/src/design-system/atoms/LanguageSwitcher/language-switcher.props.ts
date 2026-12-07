export interface LanguageSwitcherLanguage {
  id: string;
  label: string;
  href: string;
  /** BCP 47 language tag for the label and destination. */
  lang: string;
  isCurrent?: boolean;
  /** Greyed out and not selectable, e.g. when the page has no version in this language. */
  isDisabled?: boolean;
}

export interface LanguageSwitcherProps {
  languages: readonly LanguageSwitcherLanguage[];
  /** Authored or dictionary label for the dropdown and fallback trigger text. */
  label: string;
  className?: string;
  /** Optional controlled state so a navigation can coordinate dropdowns and its overlay. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}
