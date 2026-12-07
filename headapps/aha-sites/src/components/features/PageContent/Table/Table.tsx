import type { JSX } from 'react';
import type { TextField } from '@sitecore-content-sdk/nextjs';
import { getDatasource, getFieldValue } from '@/lib/component-props';
import { sanitizeHeadingHtml } from '@/components/foundation/heading/heading-field';
import {
  hasUnsafeDescriptionLink,
  isDescriptionEmpty,
  sanitizeDescriptionHtml,
} from '@/components/foundation/rich-text/description-field';
import { getIconName } from '@/components/foundation/icon/icon-field';
import { parseLabelIconPosition } from '@/components/foundation/label/label-icon-position';
import { Table as TableFE } from '@/design-system/molecules/Table/Table';
import type { RowCellFields, TableFields, TableProps } from './table.props';
import type {
  LabelItemField,
  LabelTextField,
  Row,
  RowCell,
  TableProps as TableUIComponentProps,
} from '@/design-system/molecules/Table/table.props';

/** True when the cell's Label Text field holds visible text (missing fields are allowed). */
const hasLabelText = (cell: RowCellFields | null | undefined): boolean => {
  const value = getFieldValue(cell?.LabelText)?.value;
  return typeof value === 'string' && value.trim().length > 0;
};

const hasCellValue = (cell: RowCellFields | null | undefined): boolean => {
  if (hasLabelText(cell)) return true;

  const labelItemText = getFieldValue(getDatasource(cell?.Label?.targetItem)?.Text)?.value;
  if (typeof labelItemText === 'string' && labelItemText.trim().length > 0) return true;

  const text = getFieldValue(cell?.Text)?.value;
  return typeof text === 'string' && !isDescriptionEmpty(text);
};

/**
 * Prioritize a configured label over text. In Page Builder, retain an empty text
 * field so authors can still select and edit the cell.
 *
 * Label icon position:
 * - Table Label Icon Position style empty:
 *   - Label items use their Icon Position field (empty → left).
 *   - Cell-defined labels (Label Text/Color/Icon) are left.
 * - Table style set (label-icon-left / label-icon-right): it overrides every label in the
 *   table. That happens in CSS (see the Label atom) so Pages can swap it without a re-render.
 */
const getRowCellField = (
  cell: RowCellFields | null | undefined,
  isEditing = false
): LabelTextField | LabelItemField | TextField | undefined => {
  // Label fields from Table Cell Item
  const labelTextField = getFieldValue(cell?.LabelText);
  const labelColor = getFieldValue(cell?.LabelColor)?.value ?? 'neutral';
  const labelIcon = getIconName(getFieldValue(cell?.LabelIcon));

  // Check if label text is set
  if (labelTextField && hasLabelText(cell)) {
    return {
      textField: labelTextField,
      color: labelColor.replace(/^(foreground|surface)-/, ''),
      icon: labelIcon,
    };
  }

  const labelItem = getDatasource(cell?.Label?.targetItem);

  // Check if Label field is set
  if (labelItem) {
    const color = getFieldValue(labelItem.Color)?.value ?? '';

    return {
      text: getFieldValue(labelItem.Text)?.value ?? '',
      color: color.replace(/^(foreground|surface)-/, ''),
      icon: getIconName(getFieldValue(labelItem.Icon)),
      iconPosition: parseLabelIconPosition(getFieldValue(labelItem.IconPosition)?.value),
    };
  }

  // Default to Text field
  const textField = getFieldValue(cell?.Text);
  const textValue = typeof textField?.value === 'string' ? textField.value : undefined;

  return isEditing || !isDescriptionEmpty(textValue) ? textField : undefined;
};

/**
 * Map Sitecore's datasource fields to the table UI props.
 */
const mapTableDataToUIComponentProps = (
  datasource: TableFields,
  styles: string | undefined,
  isEditing = false
): TableUIComponentProps => {
  // Page Builder edits the authored value; the published page keeps only <sup> and <sub>.
  const title = getFieldValue(datasource.Title);
  const sanitizedTitle = sanitizeHeadingHtml(title?.value);
  const titleField = isEditing
    ? title
    : sanitizedTitle
      ? { ...title, value: sanitizedTitle }
      : undefined;

  const description = getFieldValue(datasource.Description);
  const descriptionValue = description?.value;
  const descriptionField = isEditing
    ? description
    : !isDescriptionEmpty(descriptionValue) && !hasUnsafeDescriptionLink(descriptionValue)
      ? { ...description, value: sanitizeDescriptionHtml(descriptionValue) }
      : undefined;

  // A body row with any empty cell is hidden on the published page; Page Builder keeps it so
  // authors can fill it in. The first row is the heading row and always stays.
  const authoredRows = getFieldValue(datasource.TableRows)?.results?.filter(
    (row, index) =>
      isEditing ||
      index === 0 ||
      (getFieldValue(row?.RowCells)?.results ?? []).every((cell) => hasCellValue(cell))
  );

  let totalColumns = 0;
  const tableRows = authoredRows?.map((row): Row => {
    const rowCells = getFieldValue(row?.RowCells)?.results?.map((cell): RowCell => {
      const hasLabelTextFieldValue = hasLabelText(cell);
      const hasLabelItem = Boolean(getDatasource(cell?.Label?.targetItem));

      return {
        id: cell?.id,
        fieldType: hasLabelTextFieldValue
          ? 'LabelTextField'
          : hasLabelItem
            ? 'LabelItemField'
            : 'TextField',
        field: getRowCellField(cell, isEditing),
      };
    });

    totalColumns = Math.max(totalColumns, rowCells?.length ?? 0);

    return {
      id: row?.id,
      rowCells,
    };
  });

  return {
    titleField,
    descriptionField,
    tableRows,
    totalRows: tableRows?.length ?? 0,
    totalColumns,
    styles,
    isEditing,
  };
};

export const Default = ({ fields, params, page }: TableProps): JSX.Element | null => {
  const isEditing = page.mode.isEditing;
  const datasource = getDatasource(fields);
  if (!datasource || Object.keys(datasource).length === 0) {
    return isEditing ? <span className="is-empty-hint">Missing Table Datasource</span> : null;
  }

  const tableUIProps = mapTableDataToUIComponentProps(datasource, params.styles, isEditing);

  return (
    <>
      <TableFE {...tableUIProps} renderingId={params.RenderingIdentifier || undefined} />
      {isEditing && tableUIProps?.tableRows?.length === 0 && (
        <span className="is-empty-hint">Add a Table Row children to this datasource</span>
      )}
    </>
  );
};
