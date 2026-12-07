import type { ReactNode } from 'react';
import { BaseSkipLink } from '@/design-system/atoms/BaseSkipLink';
import { EmergencyBanner } from '@/design-system/organisms/EmergencyBanner';
import { UtilityNavigation } from '@/design-system/organisms/UtilityNavigation';
import { emergencyBanner, utilityNavigation } from './global-navigation.fixtures';

/** Which of the other header pieces the page shows, as an author may set the Header up. */
export interface DemoHeader {
  /** The Emergency Banner, above everything; it pushes the bars down. */
  emergencyBanner?: boolean;
  /** The Utility Navigation, which the floating bar sits under. */
  utilityNavigation?: boolean;
}

/**
 * The page around the navigation, laid out the way Layout.tsx and the Header partial design lay
 * it out: skip link, a header (Emergency Banner, Utility Navigation, then the Global
 * Navigation), then main. The hero is there for the bars to float over and the length for
 * docking to be tried.
 */
export function GlobalNavigationDemoPage({
  children,
  emergencyBanner: hasBanner = false,
  utilityNavigation: hasUtility = true,
}: DemoHeader & { children: ReactNode }) {
  return (
    <div className="min-h-[250vh] bg-aha-surface-default-primary">
      <BaseSkipLink />
      <header>
        {hasBanner && <EmergencyBanner {...emergencyBanner} />}
        {hasUtility && <UtilityNavigation {...utilityNavigation} />}
        {children}
      </header>
      <main id="main-content" tabIndex={-1} className="outline-none">
        <div className="relative h-[70vh] min-h-96 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element -- stories render outside Next.js */}
          <img
            src="/story-assets/adaptive-color/friends-laughing.jpg"
            alt=""
            width={1600}
            height={955}
            className="absolute inset-0 size-full object-cover"
          />
        </div>
        <div className="mx-auto flex max-w-(--aha-layout-container-max-width-reading) flex-col gap-(--aha-spacing-gap-lg) px-(--aha-layout-container-page-margin-inline) py-(--aha-spacing-inset-5xl)">
          <h1 className="m-0 text-heading-lg text-aha-text-default-primary">Page content</h1>
          <p className="m-0 text-body-md text-aha-text-default-secondary">
            Scroll down to dock the bar at the top of the viewport; it floats back only at the very
            top. While a menu is open the page is blurred, does not scroll, and{' '}
            <a href="#page-link" className="text-aha-text-brand-brand-1-primary underline">
              links like this one
            </a>{' '}
            are out of the tab order.
          </p>
        </div>
      </main>
    </div>
  );
}
