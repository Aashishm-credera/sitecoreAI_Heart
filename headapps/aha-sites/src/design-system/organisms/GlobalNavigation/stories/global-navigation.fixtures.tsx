import { Button, ButtonAction } from '@/design-system/atoms/BaseButton';
import { AhaIcon, type IconName } from '@/design-system/design/icons';
import { HeroCard } from '@/design-system/molecules/Card';
import { americanHeartSites } from '@/design-system/molecules/DomainDropdown/stories/domain-dropdown.fixtures';
import type { EmergencyBannerProps } from '@/design-system/organisms/EmergencyBanner';
import {
  GlobalNavigationColumn,
  GlobalNavigationMegaMenu,
  GlobalNavigationUtility,
  type GlobalNavigationLabels,
  type GlobalNavigationUtilityProps,
} from '@/design-system/organisms/GlobalNavigation';
import { PageLinkList, type PageLink } from '@/design-system/organisms/PageLinkList';
import type { UtilityNavigationProps } from '@/design-system/organisms/UtilityNavigation';

/*
 * Content shaped like the content model: Global Nav Mega Menu items, each with Page Link Lists
 * and Cards in its nav-col placeholders. Copy follows the Figma Global Navigation page; menus
 * Figma only lays out use sample copy.
 */

const pageLinks = (prefix: string, titles: string[]): PageLink[] =>
  titles.map((title, index) => ({
    id: `${prefix}-${index}`,
    title,
    link: { href: `/${prefix}/${index}` },
  }));

const photo = (src: string) => (
  // eslint-disable-next-line @next/next/no-img-element -- stories render outside Next.js
  <img src={src} alt="" width={1600} height={895} />
);

// The Media Library icons carry Figma's colour. The registry's are monochrome, so the stories
// tint them with the nearest token to Figma's #096084.
const pictorial = (name: IconName) => (
  <AhaIcon name={name} size="2xl" className="text-aha-accent-foreground-sky" />
);

const HEADPHONES = '/story-assets/adaptive-color/green-sweater.jpg';
const FRIENDS = '/story-assets/adaptive-color/friends-laughing.jpg';
// The colours Figma's Adaptive Color sampled from these photos.
const GREEN = 'rgb(73 92 70)';
const SLATE = 'rgb(77 89 93)';
const LOREM = 'Lorem ipsum dolor sit amet consectetur. Scelerisque ipsum risus.';
const LOREM_SHORT = 'Lorem ipsum dolor sit amet consectetur nullam.';

/** Accessibility Fields and dictionary phrases. */
export const labels: GlobalNavigationLabels = {
  openMenu: 'Open main menu',
  closeMenu: 'Close main menu',
  menuText: 'Menu',
  closeText: 'Close',
  back: 'Back',
  backLabel: 'Back to previous menu',
  viewAll: 'View All',
  language: 'Language',
  newTab: 'opens in a new tab',
};

export const logo = { href: '/', label: 'American Heart Association home' };

/** What authors place in nav-top-right: Donate (#243551) and, once built, Search (#242383). */
export const topRight = (
  <>
    <Button variant="primary" link={{ url: '/donate', title: 'Donate' }} />
    <ButtonAction
      variant="secondary"
      icon="interface/general/search-md"
      aria-label="Search heart.org"
    />
  </>
);

/** The Utility Navigation's content, which the compact drawer repeats. */
export const utilityContent: GlobalNavigationUtilityProps = {
  siteLinks: americanHeartSites,
  secondaryLink: { text: 'Learn CPR', href: 'https://cpr.heart.org', target: '_blank' },
  languages: [
    { id: 'en', label: 'English', href: '/en', lang: 'en', isCurrent: true },
    { id: 'es', label: 'Español', href: '/es', lang: 'es' },
  ],
};

export const utility = <GlobalNavigationUtility {...utilityContent} />;

/** The Utility Navigation bar above the nav, as the Header partial design places it. */
export const utilityNavigation: UtilityNavigationProps = {
  ...utilityContent,
  label: 'Utility',
  languageLabel: 'Language',
  socialProof: 'Anita, Austin TX donated $100',
  emergencyLink: {
    text: 'Heart Attack & Stroke Symptoms',
    href: '/heart-attack-and-stroke-symptoms',
  },
};

/** Figma's example Emergency Banner. */
export const emergencyBanner: EmergencyBannerProps = {
  enabled: true,
  icon: 'interface/alerts-feedback/alert-triangle',
  message: 'Wildfire emergency: Get safety information and lorem ipsum',
  action: { kind: 'link', href: '/wildfire-safety' },
};

export const megaMenus = (
  <>
    <GlobalNavigationMegaMenu
      id="health"
      menuLinkTitle="Explore Health Information"
      menuCta={{ text: 'Explore Health Information', href: '/health-topics' }}
    >
      <GlobalNavigationColumn>
        <PageLinkList
          variant="GlobalNavLinks"
          id="conditions"
          heading="Conditions"
          pageLinks={pageLinks('conditions', [
            'Heart Failure',
            'High Blood Pressure',
            'Cholesterol',
            'Heart Attack',
            'Arrhythmia',
            'Cardiomyopathy',
          ])}
          viewAllLink={{ href: '/health-topics/conditions' }}
        />
      </GlobalNavigationColumn>
      <GlobalNavigationColumn>
        <PageLinkList
          variant="GlobalNavLinks"
          id="staying-healthy"
          heading="Staying Healthy"
          pageLinks={pageLinks('healthy-living', [
            'Eat healthier',
            'Exercise More',
            'Sleep Better',
            'Reduce Stress',
            'Quit Vaping or Tobacco',
            'Manage Weight',
          ])}
          viewAllLink={{ href: '/healthy-living' }}
        />
      </GlobalNavigationColumn>
      <GlobalNavigationColumn>
        <HeroCard
          title="Take a health assessment"
          description={LOREM}
          link={{ href: '/health-assessment' }}
          image={photo(HEADPHONES)}
          tint={GREEN}
        />
      </GlobalNavigationColumn>
      <GlobalNavigationColumn>
        <PageLinkList
          variant="GlobalNavIconLinks"
          pageLinks={[
            {
              id: 'help-now',
              title: 'Need help now?',
              description: LOREM_SHORT,
              image: pictorial('pictoral/medical-add'),
              link: { href: '/help' },
            },
            {
              // Configured to open the donation modal (#242382) instead of navigating.
              id: 'donation',
              title: 'Make a donation',
              description: LOREM_SHORT,
              image: pictorial('pictoral/giving-heart'),
              link: { modalId: 'donation-checkout' },
            },
          ]}
        />
      </GlobalNavigationColumn>
    </GlobalNavigationMegaMenu>
    <GlobalNavigationMegaMenu
      id="support"
      menuLinkTitle="Find Help & Support"
      menuCta={{ text: 'Explore Find Help & Support', href: '/support' }}
    >
      <GlobalNavigationColumn>
        <PageLinkList
          variant="GlobalNavLinks"
          id="care-services"
          heading="Care Services"
          pageLinks={pageLinks('care', [
            'Find Care Near You',
            'Hospital Quality',
            'Telehealth',
            'Insurance Help',
            'Patient Support',
          ])}
        />
      </GlobalNavigationColumn>
      <GlobalNavigationColumn>
        <PageLinkList
          variant="GlobalNavLinks"
          id="caregivers"
          heading="For Caregivers"
          pageLinks={pageLinks('caregivers', [
            'Caregiver Resources',
            'Support Network',
            'Self-Care for Caregivers',
            'Planning Ahead',
          ])}
        />
        {/* No Heading: Figma's standalone level 2 links. */}
        <PageLinkList
          variant="GlobalNavLinks"
          id="support-more"
          pageLinks={[{ id: 'groups', title: 'Support Groups', link: { href: '/support/groups' } }]}
        />
      </GlobalNavigationColumn>
      <GlobalNavigationColumn>
        <HeroCard
          title="Find support near you"
          description={LOREM}
          link={{ href: '/support/near-you' }}
          image={photo(FRIENDS)}
          tint={SLATE}
        />
      </GlobalNavigationColumn>
      <GlobalNavigationColumn>
        <PageLinkList
          variant="GlobalNavIconLinks"
          pageLinks={[
            {
              id: 'support-help-now',
              title: 'Need help now?',
              description: LOREM_SHORT,
              image: pictorial('pictoral/medical-add'),
              link: { href: '/help' },
            },
            {
              id: 'talk',
              title: 'Talk to someone',
              description: LOREM_SHORT,
              image: pictorial('pictoral/message-heart'),
              link: { href: '/support/talk' },
            },
          ]}
        />
      </GlobalNavigationColumn>
    </GlobalNavigationMegaMenu>
    <GlobalNavigationMegaMenu
      id="involved"
      menuLinkTitle="Get Involved"
      menuCta={{ text: 'Explore Get Involved', href: '/get-involved' }}
    >
      <GlobalNavigationColumn>
        <PageLinkList
          variant="GlobalNavLinks"
          id="donate"
          heading="Donate"
          pageLinks={pageLinks('donate', [
            'Donate Now',
            'Monthly Giving',
            'Tribute Gifts',
            'Planned Giving',
          ])}
        />
        <PageLinkList
          variant="GlobalNavLinks"
          id="fundraising"
          heading="Fundraising"
          pageLinks={pageLinks('fundraising', ['Start a Fundraiser', 'Find an Event'])}
        />
      </GlobalNavigationColumn>
      <GlobalNavigationColumn>
        <PageLinkList
          variant="GlobalNavLinks"
          id="volunteer"
          heading="Volunteer"
          pageLinks={pageLinks('volunteer', [
            'Find Opportunities',
            'Volunteer at an Event',
            'Corporate Volunteering',
            'Become a CPR Instructor',
            'Youth Programs',
            'Share Your Story',
          ])}
        />
      </GlobalNavigationColumn>
      <GlobalNavigationColumn>
        <PageLinkList
          variant="GlobalNavLinks"
          id="events"
          pageLinks={[{ id: 'events', title: 'Events Near You', link: { href: '/events' } }]}
        />
        <PageLinkList
          variant="GlobalNavLinks"
          id="advocate"
          heading="Advocate"
          pageLinks={pageLinks('advocate', [
            'Take Action',
            'Policy Priorities',
            'Become an Advocate',
          ])}
        />
      </GlobalNavigationColumn>
      <GlobalNavigationColumn>
        <HeroCard
          title="Make a donation"
          description={LOREM}
          link={{ modalId: 'donation-checkout' }}
          image={photo(HEADPHONES)}
          tint={GREEN}
        />
      </GlobalNavigationColumn>
    </GlobalNavigationMegaMenu>
    <GlobalNavigationMegaMenu
      id="about"
      menuLinkTitle="About Us"
      menuCta={{ text: 'Explore About Us', href: '/about' }}
    >
      <GlobalNavigationColumn>
        <PageLinkList
          variant="GlobalNavLinks"
          id="who"
          heading="Who is American Heart"
          pageLinks={pageLinks('who', [
            'Our Mission',
            'Our History',
            'Leadership',
            'Annual Report',
            'Careers',
          ])}
        />
      </GlobalNavigationColumn>
      <GlobalNavigationColumn>
        <PageLinkList
          variant="GlobalNavLinks"
          id="about-more"
          pageLinks={[
            { id: 'news', title: 'News', link: { href: '/news' } },
            { id: 'contact', title: 'Contact Us', link: { href: '/contact' } },
            {
              id: 'financials',
              title: 'Financial Information',
              link: { href: '/about/financials' },
            },
          ]}
        />
      </GlobalNavigationColumn>
      <GlobalNavigationColumn>
        <HeroCard
          title="Our impact"
          description={LOREM}
          link={{ href: '/about/impact' }}
          image={photo(FRIENDS)}
          tint={SLATE}
        />
      </GlobalNavigationColumn>
      <GlobalNavigationColumn>
        <HeroCard
          title="Join our team"
          description={LOREM}
          link={{ href: '/about/careers' }}
          image={photo(HEADPHONES)}
          tint={GREEN}
        />
      </GlobalNavigationColumn>
    </GlobalNavigationMegaMenu>
    <GlobalNavigationMegaMenu
      id="professionals"
      menuLinkTitle="Are you a professional?"
      isRightAligned
      menuCta={{ text: 'Explore Professionals', href: '/professional' }}
    >
      <GlobalNavigationColumn>
        <PageLinkList
          variant="GlobalNavLinks"
          id="benefits"
          heading="Professional Benefits"
          pageLinks={pageLinks('benefits', [
            'New to American Heart?',
            'Use my Membership',
            'Latest Research',
            'Training & Accreditations',
            'Get Certified',
            'Explore Clinical Tools',
            'Explore Career Opportunities',
          ])}
        />
      </GlobalNavigationColumn>
      <GlobalNavigationColumn>
        <PageLinkList
          variant="GlobalNavLinks"
          id="hospitals"
          heading="Hospitals & Health Systems"
          pageLinks={pageLinks('hospitals', [
            'Improve Quality of Care',
            'Get Certified',
            'Implement Guidelines',
            'Workforce Training',
          ])}
        />
        <PageLinkList
          variant="GlobalNavLinks"
          id="community"
          heading="Community & Education"
          pageLinks={pageLinks('community', ['For Communities', 'For Education'])}
        />
      </GlobalNavigationColumn>
      <GlobalNavigationColumn>
        <HeroCard
          title="New to American Heart?"
          description={LOREM}
          link={{ href: '/professional/new' }}
          image={photo(FRIENDS)}
          tint={SLATE}
        />
      </GlobalNavigationColumn>
      <GlobalNavigationColumn>
        <PageLinkList
          variant="GlobalNavExtLinks"
          pageLinks={[
            {
              id: 'phd',
              title: 'Professional Heart Daily',
              description: 'Lorem ipsum dolor sit amet consectetur.',
              link: { href: 'https://professional.heart.org', target: '_blank' },
            },
            {
              id: 'gwtg',
              title: 'Get with the Guidelines',
              description: 'Viverra diam phasellus venenatis egestas urna sodales.',
              link: {
                href: 'https://www.heart.org/en/professional/quality-improvement',
                target: '_blank',
              },
            },
          ]}
        />
      </GlobalNavigationColumn>
    </GlobalNavigationMegaMenu>
  </>
);
