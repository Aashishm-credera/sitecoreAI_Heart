import { useId, type JSX } from 'react';
import { RichText, Text } from '@sitecore-content-sdk/nextjs';
import { isLabelVariant, Label } from '@/design-system/atoms/Label';
import { SubHeadingText } from '@/design-system/atoms/SubHeadingText';
import {
  Table as ShadcnTable,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/design-system/ui/table';
import { cn } from '@/design-system/lib/cn';
import type { LabelItemField, LabelTextField, RowCell, TableProps } from './table.props';

const isLabelTextField = (field: RowCell['field']): field is LabelTextField =>
  typeof field === 'object' && field !== null && 'textField' in field && 'color' in field;

const MIN_COLUMN_WIDTH = 160;

const HTML_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  '#39': "'",
  nbsp: ' ',
};

// Check for a populated rich-text title before using it as the table's accessible name.
const toPlainText = (html: unknown): string =>
  typeof html === 'string'
    ? html
        .replace(/<[^>]*>/g, '')
        .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, entity: string) => HTML_ENTITIES[entity])
        .replace(/\s+/g, ' ')
        .trim()
    : '';

const isLabelItemField = (field: RowCell['field']): field is LabelItemField =>
  typeof field === 'object' && field !== null && 'text' in field && 'color' in field;

const renderRowCell = (
  cell: RowCell | undefined,
  isFirstBodyColumn = false
): JSX.Element | null => {
  if (!cell?.field) return null;

  if (cell.fieldType === 'LabelTextField' && isLabelTextField(cell.field)) {
    return (
      <Label
        icon={cell.field.icon}
        iconPosition={cell.field.icon ? (cell.field.iconPosition ?? 'left') : 'none'}
        variant={isLabelVariant(cell.field.color) ? cell.field.color : 'neutral'}
      >
        <Text field={cell.field.textField} />
      </Label>
    );
  }

  if (cell.fieldType === 'LabelItemField' && isLabelItemField(cell.field)) {
    return (
      <Label
        icon={cell.field.icon}
        iconPosition={cell.field.icon ? (cell.field.iconPosition ?? 'left') : 'none'}
        variant={isLabelVariant(cell.field.color) ? cell.field.color : 'neutral'}
      >
        {cell.field.text}
      </Label>
    );
  }

  if (
    cell.fieldType === 'TextField' &&
    !isLabelItemField(cell.field) &&
    !isLabelTextField(cell.field)
  ) {
    if (isFirstBodyColumn && cell.field.value) {
      return (
        <Label variant="neutral">
          <Text field={cell.field} />
        </Label>
      );
    }
    return <Text field={cell.field} />;
  }

  return null;
};

export function Table({
  titleField,
  descriptionField,
  tableRows,
  totalColumns,
  styles,
  renderingId,
  isEditing,
}: TableProps): JSX.Element {
  const tableId = useId();
  const headerRow = tableRows?.[0];
  const bodyRows = tableRows?.slice(1) ?? [];
  const columns = Array.from({ length: totalColumns }, (_, index) => index);
  const titleId = `${tableId}-title`;
  const descriptionId = `${tableId}-description`;
  const titleText = toPlainText(titleField?.value) || undefined;
  const minTableWidth = totalColumns * MIN_COLUMN_WIDTH;

  return (
    <section
      // `component` + `data-class-change` let Pages swap style classes (e.g. label-icon-right) live.
      className={cn('component w-full min-w-0 text-(--aha-text-default-primary)', styles)}
      id={renderingId}
      data-class-change
    >
      <SubHeadingText SubHeadingField={titleField} id={titleId} isEditing={isEditing} />

      {(descriptionField || isEditing) && (
        <RichText
          className="mb-(--aha-spacing-gap-lg) text-body-md wrap-anywhere"
          field={descriptionField}
          id={descriptionId}
        />
      )}

      {totalColumns > 0 && (
        <div className="w-full min-w-0 max-w-full overflow-x-auto overscroll-x-contain [scrollbar-color:var(--aha-border-default-secondary)_var(--aha-surface-default-secondary)] [scrollbar-width:thin] [&::-webkit-scrollbar]:block [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-(--aha-surface-default-secondary) [&::-webkit-scrollbar-thumb]:rounded-(--aha-radius-pill) [&::-webkit-scrollbar-thumb]:bg-(--aha-border-default-secondary) rounded-(--aha-radius-lg) border border-(--aha-border-default-secondary) bg-(--aha-surface-default-secondary) has-[th:focus-visible]:outline-2 has-[th:focus-visible]:outline-offset-2 has-[th:focus-visible]:outline-(--aha-border-focus)">
          <ShadcnTable
            aria-describedby={descriptionField ? descriptionId : undefined}
            aria-label={titleText ? undefined : 'Data table'}
            aria-labelledby={titleText ? titleId : undefined}
            className="w-full min-w-full table-auto border-separate border-spacing-0 text-left text-body-sm [color:var(--aha-text-default-tertiary)]"
            style={{ minWidth: `${minTableWidth}px` }}
          >
            <colgroup>
              {columns.map((columnIndex) => (
                <col key={`column-${columnIndex}`} style={{ width: `${MIN_COLUMN_WIDTH}px` }} />
              ))}
            </colgroup>
            <TableHeader>
              <TableRow>
                {columns.map((columnIndex) => {
                  const cell = headerRow?.rowCells?.[columnIndex];
                  const headerId = `${tableId}-header-${columnIndex}`;
                  const headerContent = renderRowCell(cell);

                  return (
                    <TableHead
                      className="min-w-[160px] wrap-anywhere whitespace-normal border-b border-(--aha-border-default-secondary) bg-(--aha-surface-default-secondary) px-(--aha-spacing-inset-xl) py-(--aha-spacing-inset-md) text-left text-label-sm font-bold [color:var(--aha-text-default-quaternary)] align-middle focus-visible:outline-none"
                      key={cell?.id ?? `header-${columnIndex}`}
                      id={headerId}
                      scope="col"
                      // Enter at row 1, column 1 so screen readers announce the cell and
                      // native table context instead of reading the whole scroll region.
                      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
                      tabIndex={columnIndex === 0 ? 0 : undefined}
                    >
                      <div className="[text-box-edge:cap_alphabetic] [text-box-trim:trim-both]">
                        {headerContent}
                      </div>
                    </TableHead>
                  );
                })}
              </TableRow>
            </TableHeader>
            <TableBody>
              {bodyRows.map((row, rowIndex) => (
                <TableRow key={row.id ?? `row-${rowIndex}`}>
                  {columns.map((columnIndex) => {
                    const cell = row.rowCells?.[columnIndex];
                    const headerId = `${tableId}-header-${columnIndex}`;

                    return (
                      <TableCell
                        className={cn(
                          'h-(--aha-components-table-cell-height) min-w-[160px] wrap-anywhere whitespace-normal border-b border-(--aha-border-default-secondary) bg-(--aha-surface-default-primary) px-(--aha-spacing-inset-xl) py-(--aha-spacing-inset-md) text-left text-pretty align-middle',
                          rowIndex === bodyRows.length - 1 && 'border-b-0'
                        )}
                        headers={headerId}
                        key={cell?.id ?? `cell-${rowIndex}-${columnIndex}`}
                      >
                        {renderRowCell(cell, columnIndex === 0)}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </ShadcnTable>
        </div>
      )}
    </section>
  );
}
