import { getDatasource, getFieldValue } from '@/lib/component-props';
import type { CompatibleField } from '@/lib/component-props';
import type {
  ContentBlockDatasource,
  ContentBlockProps,
  SanitizeContentBlockDescription,
} from './content-block.props';

function readField<T extends object>(value: CompatibleField<T> | null | undefined): T | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined;
  const field = getFieldValue(value);
  return field && typeof field === 'object' && !Array.isArray(field) ? field : undefined;
}

/**
 * Frontend field mapping only: no fetching, rendering registration, or backend dependencies.
 * The caller supplies the existing application sanitizer so this layer stays independent of
 * Sitecore rendering adapters. Sanitization applies in Storybook and editing mode too.
 */
export function mapContentBlockFields(
  fields: ContentBlockDatasource | null | undefined,
  sanitizeDescription: SanitizeContentBlockDescription
): ContentBlockProps {
  const datasource = getDatasource(fields);
  const description = readField(datasource?.Description);
  return {
    HeadingField: readField(datasource?.Heading),
    DescriptionField: description
      ? {
          ...description,
          value: sanitizeDescription(
            typeof description.value === 'string' ? description.value : ''
          ),
        }
      : undefined,
    ImageField: readField(datasource?.Image),
    CTAField: readField(datasource?.Link ?? datasource?.CTA),
  };
}
