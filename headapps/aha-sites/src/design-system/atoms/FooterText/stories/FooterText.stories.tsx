import { sanitizeDescriptionHtml } from '@/components/foundation/rich-text/description-field';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { getFieldValue } from '@/lib/component-props';
import { FooterText } from '..';
import { legalDescription } from '@/design-system/organisms/GlobalFooter/stories/footer.fixtures';

const meta = {
  title: 'Atoms/Description Text/Footer Text',
  component: FooterText,
  tags: ['!autodocs'],
  args: { sanitizeDescription: sanitizeDescriptionHtml, DescriptionField: legalDescription },
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof FooterText>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Docs: Story = {
  render: () => (
    <article className="grid max-w-3xl gap-aha-spacing-gap-md text-body-md">
      <h1 className="text-heading-md">Description — Footer Text</h1>
      <p>
        Composes the existing DescriptionText with compact legal/copyright copy. FooterText uses
        DescriptionTextProps: DescriptionField: RichTextField, required sanitizeDescription callback
        (use the existing application sanitizer), optional isEditing, className, id and ordinary div
        attributes. the original DescriptionText consumers preserve their size behavior.
      </p>
      <p>
        Map the existing Description datasource field with getFieldValue and pass it as
        DescriptionField. FooterText always runs the injected existing sanitizeDescriptionHtml
        helper, including editing mode. SDK RichText retains field metadata and native paragraphs,
        lists and links. Empty published copy renders nothing. No copyright or organization text is
        generated in production.
      </p>
      <p>
        Uses text-body-xs, the default quaternary text token and DescriptionText focus/link styles.
        Copy wraps at all breakpoints and inherits its parent width. Place it after the footer’s
        legal links and partner marks. Link text provides accessible names; sanitized new-tab links
        receive secure rel attributes.
      </p>
      <pre>
        {
          '<FooterText sanitizeDescription={sanitizeDescriptionHtml} DescriptionField={getFieldValue(datasource.Description)} />'
        }
      </pre>
    </article>
  ),
};
export const BackendRendering: Story = {
  render: () => (
    <FooterText
      sanitizeDescription={sanitizeDescriptionHtml}
      DescriptionField={getFieldValue({ jsonValue: legalDescription })}
    />
  ),
};
export const Gallery: Story = {
  render: () => (
    <div className="grid gap-aha-spacing-gap-xl">
      <FooterText
        sanitizeDescription={sanitizeDescriptionHtml}
        DescriptionField={legalDescription}
      />
      <FooterText
        sanitizeDescription={sanitizeDescriptionHtml}
        DescriptionField={{ value: '<p>Read the <a href="/privacy">privacy policy</a>.</p>' }}
      />
      <FooterText sanitizeDescription={sanitizeDescriptionHtml} DescriptionField={{ value: '' }} />
    </div>
  ),
};
export const Playground: Story = {
  parameters: { controls: { disable: false } },
  argTypes: { DescriptionField: { control: 'object' }, isEditing: { control: 'boolean' } },
};
