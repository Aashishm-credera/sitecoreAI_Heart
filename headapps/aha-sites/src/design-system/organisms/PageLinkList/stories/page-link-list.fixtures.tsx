import { AhaIcon, type IconName } from '@/design-system/design/icons';
import type { PageLinkListProps } from '@/design-system/organisms/PageLinkList';

// The Media Library icons carry Figma's colour. The registry's are monochrome, so the stories
// tint them with the nearest token to Figma's #096084.
const pictorial = (name: IconName) => (
  <AhaIcon
    name={name}
    size="2xl"
    className="size-(--aha-space-40) text-aha-accent-foreground-sky"
  />
);
const LOREM_SHORT = 'Lorem ipsum dolor sit amet consectetur nullam.';

/** Global Nav Icon Links: Figma's secondary promo links, each with its Media Library icon. */
export const helpLinks: PageLinkListProps = {
  variant: 'GlobalNavIconLinks',
  pageLinks: [
    {
      id: 'help-now',
      title: 'Need help now?',
      description: LOREM_SHORT,
      image: pictorial('pictoral/medical-add'),
      link: { href: '/help' },
    },
    {
      id: 'donation',
      title: 'Make a donation',
      description: LOREM_SHORT,
      image: pictorial('pictoral/giving-heart'),
      link: { modalId: 'donation-checkout' },
    },
  ],
};

/** Global Nav Ext Links: Figma's Professionals menu. */
export const professionalLinks: PageLinkListProps = {
  variant: 'GlobalNavExtLinks',
  pageLinks: [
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
      link: { href: 'https://www.heart.org/en/professional/quality-improvement', target: '_blank' },
    },
  ],
};
