import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Accordion, type AccordionItemData } from '@/design-system/molecules/Accordion';

const items: AccordionItemData[] = [
  {
    anchor: 'free-trial',
    question: { value: 'Is there a free trial available?' },
    answer: { value: '<p>Yes. Read the <a href="/heart-health">guide</a>.</p>' },
  },
  {
    anchor: 'change-plan',
    question: { value: 'Can I change my plan later?' },
    answer: { value: '<p>Any time.</p>' },
  },
];

const render = (props: Partial<Parameters<typeof Accordion>[0]> = {}) =>
  renderToStaticMarkup(<Accordion title={{ value: 'Billing' }} items={items} {...props} />);

describe('Accordion', () => {
  it('renders the title as h3 and the questions as h4 buttons', () => {
    const html = render();

    expect(html).toMatch(/<h3[^>]*>Billing<\/h3>/);
    expect(html.match(/<h4/g)).toHaveLength(2);
    expect(html).toMatch(/<h4[^>]*><button[^>]*>.*Is there a free trial available\?/);
  });

  it('makes the questions h3 when there is no title', () => {
    const html = render({ title: undefined });

    expect(html).not.toContain('<h4');
    expect(html.match(/<h3/g)).toHaveLength(2);
  });

  it('starts closed with each button wired to its answer region', () => {
    const html = render();
    const buttons = [...html.matchAll(/<button([^>]*)>/g)].map(([, attributes]) => attributes);
    const panels = [...html.matchAll(/<div([^>]*role="region"[^>]*)>/g)].map(([, a]) => a);

    expect(buttons).toHaveLength(2);
    expect(panels).toHaveLength(2);
    buttons.forEach((button, index) => {
      expect(button).toContain('aria-expanded="false"');
      const controls = button.match(/aria-controls="([^"]+)"/)?.[1];
      const buttonId = button.match(/\sid="([^"]+)"/)?.[1];
      expect(panels[index]).toContain(`id="${controls}"`);
      expect(panels[index]).toContain(`aria-labelledby="${buttonId}"`);
    });
  });

  it('keeps closed answers in the DOM but hidden, so their links are not focusable', () => {
    const html = render();

    // Base UI upgrades `hidden` to `hidden="until-found"` after hydration.
    expect(html).toContain('href="/heart-health"');
    expect(html.match(/<div[^>]*\shidden=""[^>]*role="region"/g)).toHaveLength(2);
  });

  it('matches Figma insets and surface for expanded answers', () => {
    const html = render();
    const description = html.match(/<div([^>]*data-class-change="true"[^>]*)>/)?.[1];
    const outerInset = html.match(/<div class="([^"]*px-\(--aha-spacing-inset-md\)[^"]*)">/)?.[1];

    expect(outerInset).toContain('px-(--aha-spacing-inset-md)');
    expect(outerInset).toContain('pb-(--aha-spacing-inset-lg)');
    expect(description).toContain('pr-(--aha-spacing-inset-4xl)');
    expect(description).not.toContain('pt-');
    expect(description).toContain('pb-(--aha-spacing-inset-sm)');
    expect(description).toContain('gap-(--aha-spacing-gap-md)');
    expect(description).not.toContain('bg-(--aha-surface-default-primary-hover)');
    expect(description).not.toContain('rounded-(--aha-radius-lg)');
    expect(description).toContain('[margin-block-start:0]');
  });

  it('shows a top divider for collapsed items and hides it on hover, press, or expansion', () => {
    const html = render({ defaultOpen: 'change-plan' });
    const accordionItems = [...html.matchAll(/<div([^>]*data-slot="accordion-item"[^>]*)>/g)].map(
      ([, attributes]) => attributes
    );

    expect(accordionItems).toHaveLength(2);
    accordionItems.forEach((attributes) => {
      expect(attributes).toContain('before:top-0');
      expect(attributes).toContain('data-open:before:hidden');
      expect(attributes).toContain('not-last:border-b-0');
      expect(attributes).not.toContain('after:bottom-0');
      expect(attributes).toContain('has-[[data-slot=accordion-trigger]:hover]:before:hidden');
      expect(attributes).toContain('has-[[data-slot=accordion-trigger]:active]:before:hidden');
      expect(attributes).toContain('rounded-(--aha-radius-lg)');
      expect(attributes).not.toContain('rounded-none');
    });
    expect(accordionItems[0]).not.toContain('data-open=""');
    expect(accordionItems[1]).toContain('data-open=""');
    expect(accordionItems[1]).toContain('data-open:bg-(--aha-surface-default-primary-hover)');
    expect(accordionItems[1]).not.toContain('data-open:bg-transparent');
  });

  it('keeps the expanded question left-aligned while the icon remains at the end', () => {
    const html = render({ defaultOpen: 'change-plan' });
    const header = html.match(/<h4([^>]*)>/)?.[1];

    expect(header).toContain('w-full');
    expect(html).toContain('justify-between');
    expect(html).toContain('text-left');
    expect(html).toContain('min-w-0 flex-1 text-heading-xs');
    expect(html).not.toContain('aria-expanded:justify-center');
    expect(html).not.toContain('group-aria-expanded/accordion-trigger:text-center');
  });

  it('uses the design-system focus ring on the whole accordion item', () => {
    const html = render();
    const accordionItem = html.match(/<div([^>]*data-slot="accordion-item"[^>]*)>/)?.[1];

    expect(accordionItem).toContain(
      'has-[[data-slot=accordion-trigger]:focus-visible]:shadow-[0_0_0_var(--aha-space-4)_var(--aha-surface-default-primary)]'
    );
    expect(accordionItem).toContain(
      'has-[[data-slot=accordion-trigger]:focus-visible]:outline-(--aha-border-focus)'
    );
    expect(accordionItem).toContain(
      'has-[[data-slot=accordion-trigger]:focus-visible]:outline-offset-(--aha-space-4)'
    );
    expect(accordionItem).not.toContain('shadow-aha-focus-ring');
    expect(accordionItem).toContain(
      'forced-colors:has-[[data-slot=accordion-trigger]:focus-visible]:outline-[Highlight]'
    );
    expect(accordionItem).not.toContain(
      ' has-[[data-slot=accordion-trigger]:focus-visible]:outline-offset-(--aha-space-2)'
    );
  });

  it('uses the anchor as the item id for deep links', () => {
    const html = render();

    expect(html).toContain('id="free-trial"');
    expect(html).toContain('id="change-plan"');
  });

  it('hides the plus and minus icons from assistive technology', () => {
    const html = render();

    expect(html).toContain('data-aha-icon="interface/general/plus"');
    expect(html).toContain('data-aha-icon="interface/general/minus"');
    expect(html).not.toMatch(/data-aha-icon="interface\/general\/(?:plus|minus)"[^>]*role="img"/);
  });

  it('opens the default item in the server HTML and leaves the rest closed', () => {
    const html = render({ defaultOpen: 'change-plan' });
    const buttons = [...html.matchAll(/<button([^>]*)>/g)].map(([, attributes]) => attributes);

    expect(buttons[0]).toContain('aria-expanded="false"');
    expect(buttons[1]).toContain('aria-expanded="true"');
    expect(html.match(/<div[^>]*\shidden=""[^>]*role="region"/g)).toHaveLength(1);
  });

  it('ignores a default that names no item', () => {
    const html = render({ defaultOpen: 'missing' });

    expect(html).not.toContain('aria-expanded="true"');
  });

  it('opens every item in Page Builder so answers can be edited', () => {
    const html = render({ isEditing: true });

    expect(html.match(/aria-expanded="true"/g)).toHaveLength(2);
    expect(html).not.toMatch(/\shidden=/);
  });

  it('renders nothing on the published page without items', () => {
    expect(render({ items: [] })).toBe('');
  });

  it('wraps long questions instead of truncating them', () => {
    const html = render();

    expect(html).toContain('wrap-anywhere');
    expect(html).not.toMatch(/\b(?:truncate|line-clamp-\d+)\b/);
  });
});
