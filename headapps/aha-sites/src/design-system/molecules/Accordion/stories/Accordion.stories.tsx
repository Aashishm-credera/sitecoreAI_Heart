import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor } from 'storybook/test';
import { Accordion, type AccordionItemData } from '@/design-system/molecules/Accordion';

const answer = {
  value:
    '<p>Lorem ipsum dolor sit amet consectetur. Natoque habitant diam placerat orci aliquam cursus mauris bibendum phasellus. Dolor <a href="/heart-health">vestibulum</a> volutpat molestie eget. Ullamcorper tortor enim leo nulla dignissim pellentesque nisl. Volutpat imperdiet ornare ac massa mauris bibendum elementum.</p>',
};

const items: AccordionItemData[] = [
  'Is there a free trial available?',
  'Can I change my plan later?',
  'What is your cancellation policy?',
  'Can other info be added to an invoice?',
  'How does billing work?',
  'How do I change my account email?',
].map((question, index) => ({
  anchor: `faq-${index + 1}`,
  question: { value: question },
  answer,
}));

const meta = {
  title: 'Molecules/Accordion',
  component: Accordion,
  tags: ['autodocs'],
  args: {
    title: { value: 'Title goes here' },
    items,
    isEditing: false,
  },
  parameters: {
    docs: {
      description: {
        component:
          'Questions that reveal their answers one at a time. Opening an item closes the open one. Link to `#<anchor>` to open an item and scroll it to the top of the viewport.',
      },
    },
  },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ExpandedOnLoad: Story = {
  args: { defaultOpen: 'faq-2' },
};

export const WithoutTitle: Story = {
  args: { title: undefined },
};

export const LongText: Story = {
  args: {
    items: [
      {
        anchor: 'long-question',
        question: {
          value:
            'Can a question that runs well past the width of the accordion wrap onto a second and third line without ever being truncated?',
        },
        answer: {
          value: `<p>${'Supercalifragilisticexpialidocious '.repeat(12)}</p><ul><li>First point</li><li>Second point</li></ul>`,
        },
      },
      ...items.slice(1, 3),
    ],
  },
};

export const Editing: Story = {
  args: { isEditing: true },
};

const spacingQuestion =
  'How does the answer spacing behave when this question wraps onto multiple lines on smaller screens?';

// #246477: measure the layout gap and the first answer block in both rendering modes.
const answerSpacingStory = (viewport: string, isEditing = false): Story => ({
  tags: ['!dev'],
  args: {
    isEditing,
    items: [
      {
        ...items[0],
        question: { value: spacingQuestion },
        answer: { value: '<p>Answer begins here.</p><p>A second answer paragraph.</p>' },
      },
      items[1],
    ],
  },
  globals: { viewport: { value: viewport, isRotated: false } },
  play: async ({ canvas }) => {
    await document.fonts.ready;
    const trigger = canvas.getByRole('button', { name: spacingQuestion });
    const item = trigger.closest<HTMLElement>('[data-slot="accordion-item"]')!;
    const panel = document.getElementById(trigger.getAttribute('aria-controls')!)!;
    const description = panel.querySelector<HTMLElement>('[data-class-change]')!;
    const firstParagraph = canvas.getByText('Answer begins here.');
    const expectedGap = window.innerWidth >= 1600 ? 12 : window.innerWidth >= 1024 ? 11 : 10;
    const closedHeight = item.getBoundingClientRect().height;

    if (!isEditing) {
      await expect(getComputedStyle(item).rowGap).toBe('normal');
      await expect(firstParagraph).not.toBeVisible();
      await userEvent.click(trigger);
    }

    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(getComputedStyle(description).paddingTop).toBe('0px');
    await expect(getComputedStyle(item).rowGap).toBe(`${expectedGap}px`);
    await waitFor(() =>
      expect(
        firstParagraph.getBoundingClientRect().top - trigger.getBoundingClientRect().bottom
      ).toBeCloseTo(expectedGap, 1)
    );

    if (!isEditing) {
      await userEvent.click(trigger);
      await expect(trigger).toHaveAttribute('aria-expanded', 'false');
      await expect(getComputedStyle(item).rowGap).toBe('normal');
      await waitFor(() => expect(item.getBoundingClientRect().height).toBeCloseTo(closedHeight, 1));
    }
  },
});

export const AnswerSpacingSmall = answerSpacingStory('mobile');
export const AnswerSpacingMedium = answerSpacingStory('md');
export const AnswerSpacingLarge = answerSpacingStory('lg');
export const AnswerSpacingExtraLarge = answerSpacingStory('xl');
export const EditingAnswerSpacingSmall = answerSpacingStory('mobile', true);
export const EditingAnswerSpacingMedium = answerSpacingStory('md', true);
export const EditingAnswerSpacingLarge = answerSpacingStory('lg', true);
export const EditingAnswerSpacingExtraLarge = answerSpacingStory('xl', true);
