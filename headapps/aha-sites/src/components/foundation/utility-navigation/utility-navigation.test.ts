import type { ComponentRendering, Page } from '@sitecore-content-sdk/nextjs';
import { describe, expect, it } from 'vitest';
import {
  findUtilityNavigation,
  getCompleteLink,
  getUtilityNavigationLinks,
  type UtilityNavigationFields,
} from './utility-navigation';

const link = (href: string, text?: string) => ({ jsonValue: { value: { href, text } } });

const DATASOURCE: UtilityNavigationFields = {
  DomainDropdownHeading: { jsonValue: { value: 'American Heart Sites' } },
  DomainDropdownDescription: { jsonValue: { value: 'These sites open in a new tab.' } },
  SecondaryLink: link('/cpr', 'Learn CPR'),
  children: {
    results: [
      {
        id: 'professional',
        Link: link('https://professional.heart.org', 'Professional Heart Daily'),
        Description: { jsonValue: { value: 'For clinicians.' } },
      },
      { id: 'no-text', Link: link('https://no-text.heart.org') },
      { id: 'script', Link: link('javascript:alert(1)', 'Script') },
      null,
    ],
  },
};

const pageWith = (placeholders: ComponentRendering['placeholders']): Page =>
  ({ layout: { sitecore: { context: {}, route: { name: 'Home', placeholders } } } }) as Page;

describe('getCompleteLink', () => {
  it('needs link text and a safe destination', () => {
    expect(getCompleteLink(link('/cpr', ' Learn CPR '))).toEqual({
      href: '/cpr',
      target: undefined,
      text: 'Learn CPR',
    });
    expect(getCompleteLink(link('/cpr'))).toBeUndefined();
    expect(getCompleteLink(link('', 'Learn CPR'))).toBeUndefined();
    expect(getCompleteLink(link('javascript:alert(1)', 'Script'))).toBeUndefined();
    expect(getCompleteLink(null)).toBeUndefined();
  });
});

describe('getUtilityNavigationLinks', () => {
  it('keeps only complete Domain Dropdown Links, titled by their link text', () => {
    const { siteLinks, secondaryLink } = getUtilityNavigationLinks(DATASOURCE);
    expect(siteLinks).toEqual({
      label: 'American Heart Sites',
      disclaimer: 'These sites open in a new tab.',
      items: [
        {
          id: 'professional',
          title: 'Professional Heart Daily',
          description: 'For clinicians.',
          link: { href: 'https://professional.heart.org', target: undefined },
        },
      ],
    });
    expect(secondaryLink).toMatchObject({ href: '/cpr', text: 'Learn CPR' });
  });

  it('drops the dropdown without a heading or a complete link', () => {
    expect(
      getUtilityNavigationLinks({ ...DATASOURCE, DomainDropdownHeading: null }).siteLinks
    ).toBeUndefined();
    expect(
      getUtilityNavigationLinks({ ...DATASOURCE, children: { results: [] } }).siteLinks
    ).toBeUndefined();
  });
});

describe('findUtilityNavigation', () => {
  const utilityNavigation: ComponentRendering = {
    componentName: 'UtilityNavigation',
    fields: { data: { datasource: DATASOURCE } } as unknown as ComponentRendering['fields'],
  };

  it("finds the page's Utility Navigation, even inside another rendering's placeholder", () => {
    const page = pageWith({
      'headless-header': [
        {
          componentName: 'PartialDesignDynamicPlaceholder',
          placeholders: { 'sxa-header': [utilityNavigation] },
        },
      ],
    });
    expect(findUtilityNavigation(page)).toBe(DATASOURCE);
  });

  it('returns nothing when the page has no Utility Navigation or it has no datasource', () => {
    expect(findUtilityNavigation(pageWith({ 'headless-main': [] }))).toBeUndefined();
    expect(
      findUtilityNavigation(
        pageWith({ 'headless-header': [{ componentName: 'UtilityNavigation', fields: {} }] })
      )
    ).toBeUndefined();
  });
});
