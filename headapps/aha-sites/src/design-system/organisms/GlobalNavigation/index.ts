// Named after the content model: the Global Navigation rendering, the Global Nav Mega Menu UI
// component and its nav-col placeholders. The Nav Link Lists and Page Link Lists placed in those
// columns are the NavLinkList and PageLinkList organisms.
export { GlobalNavigation } from './GlobalNavigation';
export { GlobalNavigationMegaMenu } from './GlobalNavigationMegaMenu';
export { GlobalNavigationColumn } from './GlobalNavigationColumn';
export { GlobalNavigationUtility } from './GlobalNavigationUtility';
export type {
  GlobalNavigationLabels,
  GlobalNavigationLanguage,
  GlobalNavigationLink,
  GlobalNavigationMegaMenuProps,
  GlobalNavigationProps,
  GlobalNavigationUtilityProps,
} from './global-navigation.props';

// For the Global Nav variants of Nav Link List and Page Link List, which take part in the compact
// drill-down.
export { useGlobalNavigation } from './global-navigation-context';
export { GlobalNavigationOnly } from './GlobalNavigationOnly';
export { GlobalNavigationBack, GlobalNavigationDivider } from './GlobalNavigationParts';
export { MEGA_MENU_RIGHT_ALIGNED_CLASS, ROW_INTERACTION } from './global-navigation-styles';
