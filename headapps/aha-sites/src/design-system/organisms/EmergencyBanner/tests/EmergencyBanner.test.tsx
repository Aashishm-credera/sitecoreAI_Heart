import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  EmergencyBanner,
  type EmergencyBannerProps,
} from '@/design-system/organisms/EmergencyBanner';

const props: EmergencyBannerProps = {
  enabled: true,
  icon: 'interface/alerts-feedback/alert-triangle',
  message: 'Wildfire emergency: Get safety information and lorem ipsum',
  action: { kind: 'link', href: 'https://www.heart.org/safety' },
};

describe('EmergencyBanner server rendering', () => {
  it('renders readable plain text, secure navigation, and decorative icons without live announcements', () => {
    const html = renderToStaticMarkup(
      <EmergencyBanner {...props} id="emergency" className="slot" />
    );
    expect(html).toContain('id="emergency"');
    expect(html).toContain('slot');
    expect(html).toContain(props.message);
    expect(html).toContain('target="_blank" rel="noopener noreferrer"');
    expect(html).toContain('aria-label="Emergency notice"');
    expect(html).toContain('aria-label="Dismiss emergency notice"');
    expect(html.match(/aria-hidden="true"/g)).toHaveLength(2);
    expect(html).toContain('data-icon-name="interface/arrows/chevron-right"');
    expect(html).not.toMatch(/aria-live|role="alert"|aria-haspopup/);
  });

  it('supports localized landmark names and falls back for blank labels', () => {
    expect(
      renderToStaticMarkup(<EmergencyBanner {...props} regionLabel="Urgent guidance" />)
    ).toContain('aria-label="Urgent guidance"');
    expect(renderToStaticMarkup(<EmergencyBanner {...props} regionLabel=" " />)).toContain(
      'aria-label="Emergency notice"'
    );
  });

  it('renders a dialog trigger with its message as the accessible name', () => {
    const html = renderToStaticMarkup(
      <EmergencyBanner {...props} action={{ kind: 'dialog', onOpenDialog: () => {} }} />
    );
    expect(html).toContain('aria-haspopup="dialog"');
    expect(html).not.toContain('<a ');
    expect(html).toContain(props.message);
  });

  it('supports optional dismissal and alternate registered icons', () => {
    const html = renderToStaticMarkup(<EmergencyBanner {...props} dismissible={false} />);
    expect(html).not.toContain('<button');
    const alternate = renderToStaticMarkup(
      <EmergencyBanner {...props} icon="interface/alerts-feedback/alert-circle" />
    );
    expect(alternate).toContain('data-aha-icon="interface/alerts-feedback/alert-circle"');
  });

  it.each([null, '', ' ', '\n\t'])('omits blank content (%j)', (message) => {
    expect(renderToStaticMarkup(<EmergencyBanner {...props} message={message} />)).toBe('');
  });

  it.each([
    null,
    '',
    'javascript:alert(1)',
    'data:text/html,unsafe',
    'vbscript:unsafe',
    '\u0000https://heart.org',
    'https://[invalid',
  ])('rejects unsafe URLs (%j)', (href) => {
    expect(
      renderToStaticMarkup(<EmergencyBanner {...props} action={{ kind: 'link', href }} />)
    ).toBe('');
  });

  it('omits disabled sites and missing or unapproved required icons', () => {
    expect(renderToStaticMarkup(<EmergencyBanner {...props} enabled={false} />)).toBe('');
    expect(renderToStaticMarkup(<EmergencyBanner {...props} icon={null} />)).toBe('');
    expect(
      renderToStaticMarkup(
        // @ts-expect-error Simulate untrusted CMS input bypassing the adapter.
        <EmergencyBanner {...props} icon="https://unapproved.example/icon.svg" />
      )
    ).toBe('');
  });

  it.each(['/safety#prepare', '#prepare', 'https://www.heart.org/safety#prepare'])(
    'supports destinations with fragments (%j)',
    (href) => {
      expect(
        renderToStaticMarkup(<EmergencyBanner {...props} action={{ kind: 'link', href }} />)
      ).toContain(`href="${href}"`);
    }
  );

  it('falls back to the required dictionary default when the value is null', () => {
    expect(renderToStaticMarkup(<EmergencyBanner {...props} dismissText={null} />)).toContain(
      '>Dismiss</span>'
    );
  });

  it('escapes untrusted content and preserves long text', () => {
    const message = '<script>alert("unsafe")</script> & ' + 'Safety'.repeat(250);
    const html = renderToStaticMarkup(<EmergencyBanner {...props} message={message} />);
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('<script>');
    expect(html).toContain('Safety'.repeat(250));
  });

  it('keeps the visible dismiss copy in its accessible name', () => {
    const html = renderToStaticMarkup(
      <EmergencyBanner {...props} dismissText="Close" dismissAccessibleLabel="Dismiss notice" />
    );
    expect(html).toContain('aria-label="Close"');
  });

  it('preserves a usable dismiss name when configured labels are blank', () => {
    const html = renderToStaticMarkup(
      <EmergencyBanner {...props} dismissText="  " dismissAccessibleLabel="" />
    );
    expect(html).toContain('aria-label="Dismiss"');
    expect(html).toContain('>Dismiss</span>');
  });
});
