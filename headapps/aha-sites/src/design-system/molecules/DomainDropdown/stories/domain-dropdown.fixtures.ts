import type { DomainDropdownProps } from '@/design-system/molecules/DomainDropdown';

/*
 * Sample content. The first site's copy is Figma's; Figma's content notes recommend the 8 to 12
 * most visited domains, each with a one-line description.
 */
export const americanHeartSites: DomainDropdownProps = {
  label: 'American Heart Sites',
  disclaimer:
    'These sites are part of the American Heart Association ecosystem and open in a new tab.',
  items: [
    {
      id: 'professional',
      title: 'Professional Heart Daily',
      description:
        'For clinicians/researchers. Science news, journals, guidelines, conferences, and AHA membership info.',
      link: { href: 'https://professional.heart.org', target: '_blank' },
    },
    {
      id: 'cpr',
      title: 'CPR & First Aid',
      description: 'Courses, certification and instructor resources.',
      link: { href: 'https://cpr.heart.org', target: '_blank' },
    },
    {
      id: 'stroke',
      title: 'American Stroke Association',
      description: 'Stroke warning signs, recovery and support for survivors and caregivers.',
      link: { href: 'https://www.stroke.org', target: '_blank' },
    },
    {
      id: 'go-red',
      title: 'Go Red for Women',
      description: 'Heart health for women, and the movement to end heart disease in women.',
      link: { href: 'https://www.goredforwomen.org', target: '_blank' },
    },
    {
      id: 'journals',
      title: 'AHA Journals',
      description: 'Circulation, Stroke, Hypertension and the other peer-reviewed AHA journals.',
      link: { href: 'https://www.ahajournals.org', target: '_blank' },
    },
    {
      id: 'support',
      title: 'Support Network',
      description: 'Connect with others living with heart disease or stroke, and their families.',
      link: { href: 'https://supportnetwork.heart.org', target: '_blank' },
    },
  ],
};
