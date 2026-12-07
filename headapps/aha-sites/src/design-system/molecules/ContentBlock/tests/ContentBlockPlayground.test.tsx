import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  ContentBlockPlayground,
  type ContentBlockPlaygroundProps,
} from '../stories/ContentBlockPlayground';

const args: ContentBlockPlaygroundProps = {
  heading: 'Contact',
  description: '<p>Get in touch.</p>',
  ctaLabel: 'Contact us',
  ctaURL: '/contact',
};
const render = (props: ContentBlockPlaygroundProps) =>
  renderToStaticMarkup(<ContentBlockPlayground {...props} />);

describe('ContentBlock Storybook controls', () => {
  it('reflects changed heading, rich text, image, label, and URL values', () => {
    expect(render(args)).toContain('Get in touch.');
    const html = render({
      heading: 'Hours',
      description: '<p><strong>Weekdays</strong></p>',
      image: {
        value: { src: '/story-assets/landscape.svg', alt: 'Landscape', width: 320, height: 200 },
      },
      ctaLabel: 'Read more',
      ctaURL: '/hours',
    });
    expect(html).toContain('Hours');
    expect(html).toContain('<strong>Weekdays</strong>');
    expect(html).toContain('alt="Landscape"');
    expect(html).toContain('href="/hours"');
    expect(html).toContain('Read more');
    expect(html).not.toContain('Contact us');
  });

  it('sanitizes editable HTML and omits unsafe media and CTA values', () => {
    const html = render({
      ...args,
      description: '<p onclick="bad()">Safe<script>bad()</script></p>',
      image: { value: { src: 'javascript:bad' } },
      ctaURL: 'javascript:bad',
    });
    expect(html).toContain('<p>Safe</p>');
    expect(html).not.toMatch(/onclick|<script|javascript:|<img|<a /);
  });

  it('allows all controls to be cleared without leaving empty markup', () => {
    expect(render({ heading: '', description: '', ctaLabel: '', ctaURL: '' })).toBe('');
  });
});
