import type { ContentBlockFields } from '..';

export const nationalCenter = {
  Heading: { value: 'National Center' },
  Description: { value: '<p>7272 Greenville Ave.<br />Dallas, TX 75231</p>' },
} satisfies ContentBlockFields;

export const customerService = {
  Heading: { value: 'Customer Service' },
  Description: { value: '<p><a href="tel:18002428721">1-800-242-8721</a></p>' },
} satisfies ContentBlockFields;

export const hours = {
  Heading: { value: 'Hours' },
  Description: {
    value:
      '<p>Monday - Friday: 7 AM – 7 PM CT<br />Saturday: 9 AM – 5 PM CT<br />Closed on Sundays</p>',
  },
} satisfies ContentBlockFields;

export const sampleImage = {
  value: {
    src: '/story-assets/landscape.svg',
    alt: 'Illustrated landscape',
    width: 320,
    height: 200,
  },
};

export const sampleCTA = {
  value: {
    href: 'https://www.heart.org',
    text: 'Visit the American Heart Association',
    target: '_blank',
  },
};
