import { Fragment } from 'react';
import type { ImageField, Page } from '@sitecore-content-sdk/nextjs';
import { LayoutServicePageState } from '@sitecore-content-sdk/nextjs';
import { Button } from '@/design-system/atoms/BaseButton';
import { FooterText } from '@/design-system/atoms/FooterText';
import type { IconName } from '@/design-system/design/icons';
import { ContentBlock, mapContentBlockFields } from '@/design-system/molecules/ContentBlock';
import {
  nationalCenter,
  customerService,
  hours,
} from '@/design-system/molecules/ContentBlock/stories/content-block.fixtures';
import { sanitizeDescriptionHtml } from '@/components/foundation/rich-text/description-field';
import { ImageList, type ImageListItem } from '@/design-system/organisms/ImageList';
import { NavLinkList, type NavLink } from '@/design-system/organisms/NavLinkList';
import type { FooterUIProps } from '..';
import { FooterContactContent } from '../FooterContactContent';

// Illustrative authoring data only. No sample content is imported by production components.
export const footerLogo: ImageField = {
  value: {
    src: '/logos/aha/wordmark/lg.svg',
    alt: 'American Heart Association',
    width: 166,
    height: 58,
  },
};
export const socialImages: ImageListItem[] = [
  ['facebook', 'Facebook', 'https://www.facebook.com'],
  ['instagram', 'Instagram', 'https://www.instagram.com'],
  ['x-twitter', 'X', 'https://x.com'],
  ['linkedin', 'LinkedIn', 'https://www.linkedin.com'],
  ['tiktok', 'TikTok', 'https://www.tiktok.com'],
  ['youtube', 'YouTube', 'https://www.youtube.com'],
  ['pinterest', 'Pinterest', 'https://www.pinterest.com'],
].map(([slug, label, href]) => ({
  id: slug,
  icon: `miscellaneous/social/${slug}-gray` as IconName,
  image: {
    value: {
      src: `/icons/miscellaneous/social/${slug}-gray.svg`,
      alt: label,
      width: 24,
      height: 24,
    },
  },
  link: { href, target: '_blank' },
  ariaLabel: `American Heart Association on ${label}`,
}));
export const partnerImages: ImageListItem[] = [
  ['national-health-council', 'National Health Council', 62, 'https://nationalhealthcouncil.org'],
  ['bbb-accredited-charity', 'BBB Accredited Charity', 40, 'https://give.org'],
  ['charity-navigator', 'Charity Navigator', 75, 'https://www.charitynavigator.org'],
  ['sectigo', 'Secured by Sectigo', 106, 'https://www.sectigo.com'],
].map(([slug, label, width, href]) => ({
  id: String(slug),
  image: {
    value: { src: `/logos/partner/${slug}/default.svg`, alt: String(label), width, height: 64 },
  },
  link: { href: String(href), target: '_blank' },
}));
// One Global Footer Inline Links rendering; Cookie Settings is its last Nav Link.
export const legalLinks: NavLink[] = [
  'Sitemap',
  'Privacy Policy',
  'Medical Advice Disclaimer',
  'Accessibility Statement',
  'Copyright Policy',
  'Ethics Policy',
  'Conflict of Interest Policy',
  'Linking Policy',
  'Whistleblower Policy',
  'Content Editor Guidelines',
  'Suppliers & Providers',
  'State Fundraising Notices',
].map((text, index) => ({ id: `${index}`, text, link: { href: '#example-destination' } }));
legalLinks.push({
  id: 'cookies',
  text: 'Cookie Settings',
  opensCookieSettings: true,
});
export const legalDescription = {
  value:
    '<p>©2026 American Heart Association, Inc. All rights reserved. Unauthorized use prohibited. The American Heart Association is a qualified 501(c)(3) tax-exempt organization. Tax ID Number: 13-5613797</p><p>*Red Dress™ DHHS | Go Red for Women® &amp; National Wear Red Day® are trademarks of American Heart Association, Inc.</p>',
};

export const navLinks = (texts: string[]): NavLink[] =>
  texts.map((text, index) => ({ id: `${index}`, text, link: { href: '#example-destination' } }));

// One Nav Link List rendering per audience group, as authored in the footer columns.
const audience = (heading: string, texts: string[]) => (
  <NavLinkList
    key={heading}
    variant="Default"
    heading={{ id: 'primary', text: heading, link: { href: '#example-destination' } }}
    links={navLinks(texts)}
    exploreAllLabel="Explore All"
  />
);

export const footerExample: FooterUIProps = {
  as: 'footer',
  heading: { value: 'American Heart Association resources' },
  navigationLabel: 'Footer navigation',
  logoLabel: 'American Heart Association home',
  homeLink: { href: '/' },
  LogoField: footerLogo,
  DescriptionField: { value: 'Together, we advance health & hope for every heart.' },
  TopColumns: [
    <FooterContactContent
      key="contact"
      items={[
        ...[nationalCenter, customerService, hours].map((fields, index) => ({
          id: `contact-${index}`,
          kind: 'detail' as const,
          content: <ContentBlock {...mapContentBlockFields(fields, sanitizeDescriptionHtml)} />,
        })),
        {
          id: 'contact-action',
          kind: 'action',
          content: (
            <Button variant="secondary" link={{ url: '#example-contact', title: 'Contact us' }} />
          ),
        },
        {
          id: 'donate-action',
          kind: 'action',
          content: (
            <Button
              variant="primary"
              link={{ url: '#example-donate', title: 'Donate now' }}
              icon="interface/general/heart-rounded"
              styles="button-icon-right"
            />
          ),
        },
        {
          id: 'social',
          kind: 'other',
          content: (
            <ImageList
              variant="FooterIcons"
              items={socialImages}
              className="pb-aha-spacing-inset-xl"
            />
          ),
        },
      ]}
    />,
    <Fragment key="general">
      <NavLinkList
        variant="Default"
        className="nav-link-list-primary"
        links={navLinks([
          'Explore Health Information',
          'Find Help & Care',
          'Get Involved',
          'About Us',
          'Are you a Professional?',
        ])}
      />
      <NavLinkList
        variant="Default"
        className="nav-link-list-primary"
        links={navLinks([
          'Shop',
          'Careers',
          'News & Stories',
          'Media Newsroom',
          'Investor Information',
        ])}
      />
      <NavLinkList
        variant="Default"
        links={navLinks(['Learn CPR', 'Warning Symptoms', 'American Heart Sites'])}
      />
    </Fragment>,
    <Fragment key="women-business">
      {audience('For Women', [
        'Emergency Symptoms in Women',
        'Go Red For Women Campaigns',
        'Research & Information',
        'Life Stages',
        'Initiatives',
      ])}
      {audience('For Business', [
        'Workplace Heart Health',
        'Workplace Giving',
        'Corporate Partnerships',
        'Corporate Volunteering',
        'Sponsorship Opportunities',
        'American Heart Association Ventures',
      ])}
    </Fragment>,
    <Fragment key="communities">
      {audience('For Communities', [
        'Community Health',
        'Health System Transformation',
        'Food System Forum',
      ])}
      {audience('For Education', [
        'Children’s Heart Health',
        'School Volunteer Clubs',
        'School Programs',
        'Children’s Initiatives',
      ])}
      {audience('For Youth', ['Young Leader Volunteering', 'Youth Programs & Events'])}
    </Fragment>,
  ],
  BottomRows: [
    <Fragment key="legal-navigation">
      <NavLinkList
        variant="GlobalFooterInlineLinks"
        heading={{ id: 'legal', text: 'Legal' }}
        links={legalLinks}
      />
      <ImageList items={partnerImages} className="mt-aha-spacing-inset-4xl" />
    </Fragment>,
    <FooterText
      key="legal-copy"
      sanitizeDescription={sanitizeDescriptionHtml}
      DescriptionField={legalDescription}
    />,
  ],
};

export const fixturePage: Page = {
  layout: { sitecore: { context: {}, route: null } },
  locale: 'en',
  mode: {
    name: LayoutServicePageState.Normal,
    designLibrary: { isVariantGeneration: false },
    isNormal: true,
    isPreview: false,
    isEditing: false,
    isDesignLibrary: false,
  },
};
