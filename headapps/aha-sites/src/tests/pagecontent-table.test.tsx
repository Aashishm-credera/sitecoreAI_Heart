import { renderToStaticMarkup } from 'react-dom/server';
import { LayoutServicePageState } from '@sitecore-content-sdk/nextjs';
import { describe, expect, it } from 'vitest';
import { Default as TableRendering } from '@/components/features/PageContent/Table/Table';
import type { TableProps } from '@/components/features/PageContent/Table/table.props';

const createRenderingProps = (fields: TableProps['fields'], isEditing = false): TableProps =>
  ({
    fields,
    rendering: {},
    params: { RenderingIdentifier: 'sitecore-table', styles: 'custom-table' },
    page: {
      layout: {},
      locale: 'en',
      mode: {
        name: isEditing ? LayoutServicePageState.Edit : LayoutServicePageState.Normal,
        designLibrary: { isVariantGeneration: false },
        isNormal: !isEditing,
        isPreview: false,
        isEditing,
        isDesignLibrary: false,
      },
    },
  }) as TableProps;

describe('PageContent Table adapter', () => {
  it('maps Sitecore rows, text fields, and label references into the table molecule', () => {
    const props = createRenderingProps({
      data: {
        datasource: {
          Title: { jsonValue: { value: 'Care options' } },
          Description: { jsonValue: { value: '<p>Compare options.</p>' } },
          TableRows: {
            results: [
              {
                id: 'header',
                RowCells: {
                  results: [
                    { id: 'header-category', Text: { jsonValue: { value: 'Category' } } },
                    { id: 'header-detail', Text: { value: 'Details' } },
                  ],
                },
              },
              {
                id: 'body',
                RowCells: {
                  results: [
                    {
                      id: 'body-label',
                      Label: {
                        targetItem: {
                          Text: { value: 'Recommended' },
                          Color: { value: 'foreground-success' },
                          Icon: {
                            name: 'check',
                            url: '/icons/Interface/General/check.svg',
                            fields: {},
                          },
                        },
                      },
                    },
                    { id: 'body-text', Text: { value: 'Available' } },
                  ],
                },
              },
            ],
          },
        },
      },
    });

    const html = renderToStaticMarkup(<TableRendering {...props} />);

    expect(html).toContain('Care options');
    expect(html).toContain('Compare options.');
    expect(html).toContain('Category');
    expect(html).toContain('Details');
    expect(html).toContain('Recommended');
    expect(html).toContain('Available');
    expect(html).toContain('bg-(--aha-feedback-success-bg-primary)');
    expect(html).toContain('text-(--badge-foreground-success)');
    expect(html).not.toContain('bg-(--aha-accent-surface-neutral)');
    expect(html).toContain('data-aha-icon="interface/general/check"');
    expect(html).toContain('id="sitecore-table"');
    expect(html).toContain('custom-table');
  });

  it('preserves the White variant for cell labels and referenced Label items', () => {
    const props = createRenderingProps({
      TableRows: {
        results: [
          {
            id: 'header',
            RowCells: {
              results: [
                { id: 'first-heading', Text: { value: 'Cell label' } },
                { id: 'second-heading', Text: { value: 'Referenced label' } },
              ],
            },
          },
          {
            id: 'body',
            RowCells: {
              results: [
                {
                  id: 'cell-label',
                  LabelText: { value: 'White cell' },
                  LabelColor: { value: 'foreground-white' },
                },
                {
                  id: 'referenced-label',
                  Label: {
                    targetItem: {
                      Text: { value: 'White reference' },
                      Color: { value: 'surface-white' },
                      Icon: {},
                    },
                  },
                },
              ],
            },
          },
        ],
      },
    });
    const html = renderToStaticMarkup(<TableRendering {...props} />);
    const cells = [...html.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((match) => match[1]);

    expect(cells).toHaveLength(2);
    for (const cell of cells) {
      expect(cell).toContain('bg-(--aha-surface-default-primary)');
      expect(cell).toContain('text-(--badge-foreground-neutral)');
      expect(cell).not.toContain('bg-(--aha-surface-default-secondary)');
    }
  });

  it('uses the direct Sitecore datasource shape as well as a wrapped datasource', () => {
    const props = createRenderingProps({
      Title: { value: 'Direct datasource title' },
      TableRows: {
        results: [
          {
            id: 'header',
            RowCells: { results: [{ id: 'heading', Text: { value: 'Heading' } }] },
          },
        ],
      },
    });

    expect(renderToStaticMarkup(<TableRendering {...props} />)).toContain(
      'Direct datasource title'
    );
  });

  it('keeps only superscript and subscript in the published title', () => {
    const props = createRenderingProps({
      Title: {
        value:
          '<p>CO<sub>2</sub> <script>alert(1)</script><strong class="x">level</strong><sup>1</sup></p>',
      },
    });
    const html = renderToStaticMarkup(<TableRendering {...props} />);

    expect(html).toMatch(/<h3[^>]*>CO<sub>2<\/sub> alert\(1\)level<sup>1<\/sup><\/h3>/);
    expect(html).not.toContain('<script');
    expect(html).not.toContain('<strong');
    expect(html).not.toContain('<p>CO');
  });

  it('omits a title that is empty after sanitization on the published page', () => {
    const props = createRenderingProps({ Title: { value: '<p> </p>' } });

    expect(renderToStaticMarkup(<TableRendering {...props} />)).not.toContain('<h3');
  });

  it('shows a missing-datasource hint only in editing mode', () => {
    const publishedHtml = renderToStaticMarkup(
      <TableRendering {...createRenderingProps(undefined)} />
    );
    const editingHtml = renderToStaticMarkup(
      <TableRendering {...createRenderingProps(undefined, true)} />
    );

    expect(publishedHtml).toBe('');
    expect(editingHtml).toContain('Missing Table Datasource');
  });

  it('uses the Label item Icon Position and lets the rendering style override it in CSS', () => {
    const icon = { name: 'check', url: '/icons/Interface/General/check.svg', fields: {} };
    const props = createRenderingProps({
      TableRows: {
        results: [
          {
            id: 'header',
            RowCells: { results: [{ id: 'heading', Text: { value: 'Heading' } }] },
          },
          {
            id: 'item-right',
            RowCells: {
              results: [
                {
                  id: 'item-right-cell',
                  Label: {
                    targetItem: {
                      Text: { value: 'Right item' },
                      Color: { value: 'foreground-success' },
                      Icon: icon,
                      IconPosition: { value: 'Right' },
                    },
                  },
                },
              ],
            },
          },
          {
            id: 'cell-label',
            RowCells: {
              results: [
                {
                  id: 'cell-label-cell',
                  LabelText: { value: 'Cell label' },
                  LabelColor: { value: 'surface-brand' },
                  LabelIcon: icon,
                },
              ],
            },
          },
        ],
      },
    });
    props.params = { ...props.params, styles: 'label-icon-left' };

    const html = renderToStaticMarkup(<TableRendering {...props} />);
    const root = html.match(/<section[^>]*>/)?.[0];
    const icons = [...html.matchAll(/<[^>]*data-aha-icon="[^"]*"[^>]*>/g)].map((m) => m[0]);

    // The style class sits on the Pages-swappable root.
    expect(root).toMatch(/class="component\s/);
    expect(root).toContain('label-icon-left');
    expect(root).toContain('data-class-change');
    // Label item field → right; cell-defined label → default left.
    expect(icons).toHaveLength(2);
    expect(icons[0]).toMatch(/(?:^|\s)order-last(?:\s|")/);
    expect(icons[1]).toMatch(/(?:^|\s)order-first(?:\s|")/);
    // Both carry the ancestor override classes, so the root style wins.
    icons.forEach((tag) => expect(tag).toContain('[.label-icon-left_&amp;]:order-first'));
  });

  it('keeps empty text fields available in Page Builder', () => {
    const props = createRenderingProps(
      {
        TableRows: {
          results: [
            {
              id: 'header',
              RowCells: { results: [{ id: 'heading', Text: { value: 'Heading' } }] },
            },
            {
              id: 'body',
              RowCells: { results: [{ id: 'empty-cell', Text: { value: '' } }] },
            },
          ],
        },
      },
      true
    );

    const html = renderToStaticMarkup(<TableRendering {...props} />);

    expect(html).toContain('<table');
    expect(html).toContain('<td');
  });

  describe('body rows with an empty cell', () => {
    const fields: TableProps['fields'] = {
      TableRows: {
        results: [
          {
            id: 'header',
            RowCells: {
              results: [
                { id: 'heading-name', Text: { value: 'Name' } },
                { id: 'heading-status', Text: { value: '' } },
              ],
            },
          },
          {
            id: 'complete',
            RowCells: {
              results: [
                { id: 'complete-text', Text: { value: 'Complete row' } },
                {
                  id: 'complete-label',
                  Label: {
                    targetItem: { Text: { value: 'Active' }, Color: { value: '' }, Icon: {} },
                  },
                },
              ],
            },
          },
          {
            id: 'cell-label',
            RowCells: {
              results: [
                { id: 'cell-label-text', Text: { value: 'Cell label row' } },
                { id: 'cell-label-label', LabelText: { value: 'Pending' } },
              ],
            },
          },
          {
            id: 'empty-text',
            RowCells: {
              results: [
                { id: 'empty-text-name', Text: { value: 'Empty text row' } },
                { id: 'empty-text-status', Text: { value: '<p> </p>' } },
              ],
            },
          },
          {
            id: 'empty-label',
            RowCells: {
              results: [
                { id: 'empty-label-name', Text: { value: 'Empty label row' } },
                {
                  id: 'empty-label-status',
                  LabelText: { value: '  ' },
                  Label: { targetItem: { Text: { value: '' }, Color: { value: '' }, Icon: {} } },
                },
              ],
            },
          },
        ],
      },
    };

    it('hides the row on the published page and keeps the heading row', () => {
      const html = renderToStaticMarkup(<TableRendering {...createRenderingProps(fields)} />);

      expect(html).toContain('Name');
      expect(html).toContain('Complete row');
      expect(html).toContain('Cell label row');
      expect(html).not.toContain('Empty text row');
      expect(html).not.toContain('Empty label row');
    });

    it('keeps the row in Page Builder', () => {
      const html = renderToStaticMarkup(<TableRendering {...createRenderingProps(fields, true)} />);

      expect(html).toContain('Empty text row');
      expect(html).toContain('Empty label row');
    });
  });
});
