import { Children, cloneElement, isValidElement, type JSX, type ReactNode } from 'react';
import { AppPlaceholder } from '@sitecore-content-sdk/nextjs';
import type { ComponentRendering } from '@sitecore-content-sdk/nextjs';
import { GlobalFooter } from '@/design-system/organisms/GlobalFooter';
import { FooterContactContent } from '@/design-system/organisms/GlobalFooter/FooterContactContent';
import type { FooterContactItem } from '@/design-system/organisms/GlobalFooter/global-footer.props';
import type { FooterUIProps } from '@/design-system/organisms/GlobalFooter';
import { isHiddenInPageEditing } from '@/components/foundation/partial-design/partial-design';
import { hasPlaceholderContent } from '@/components/foundation/placeholder/placeholder-content';
import { getDatasource, getFieldValue } from '@/lib/component-props';
import type { GlobalFooterProps } from './global-footer.props';

// The top container holds the columns side by side; the rows stack beneath it.
const COLUMN_PLACEHOLDERS = ['footer-col1', 'footer-col2', 'footer-col3', 'footer-col4'];
const ROW_PLACEHOLDERS = ['footer-row1', 'footer-row2'];

/** Older published footer layouts still name the compact contact variant `Default`. */
function withSimpleContactBlocks(rendering: ComponentRendering): ComponentRendering {
  return {
    ...rendering,
    placeholders: Object.fromEntries(
      Object.entries(rendering.placeholders ?? {}).map(([name, children]) => [
        name,
        name.startsWith('footer-col1-')
          ? children.map((child) =>
              child.componentName === 'AhaContentBlock' &&
              (!child.params?.FieldNames?.trim() || child.params.FieldNames === 'Default')
                ? { ...child, params: { ...child.params, FieldNames: 'SimpleBlock' } }
                : child
            )
          : children,
      ])
    ),
  };
}

/** Keep SDK rendering/chrome elements intact while applying the shared contact layout. */
function renderContactContent(
  components: ReactNode[],
  data: ComponentRendering[],
  isEditing: boolean
): ReactNode {
  const compose = (children: ReactNode[]) => (
    <FooterContactContent
      items={children.map((content, index): FooterContactItem => {
        const rendering = data[index];
        return {
          id: rendering?.uid || `footer-contact-${index}`,
          kind:
            rendering?.componentName === 'AhaContentBlock'
              ? 'detail'
              : rendering?.componentName === 'BaseButton'
                ? 'action'
                : 'other',
          content,
        };
      })}
    />
  );

  // The SDK groups editing children inside one placeholder metadata element. Clone that
  // element so its opening/closing chromes still enclose the entire composed placeholder;
  // each child keeps its own rendering metadata and inline field editing.
  if (isEditing) {
    const [metadata] = components;
    if (
      components.length === 1 &&
      isValidElement<{ children?: ReactNode }>(metadata) &&
      Children.count(metadata.props.children) === data.length
    ) {
      return cloneElement(metadata, {}, compose(Children.toArray(metadata.props.children)));
    }
    // Preserve unfamiliar SDK editor markup rather than dropping authored components.
    return components;
  }

  return compose(components);
}

function renderPlaceholderChildren(
  components: ReactNode[],
  data: ComponentRendering[],
  isEditing: boolean,
  className: (index: number, count: number) => string
): ReactNode {
  const wrap = (children: ReactNode[]) =>
    children.map((content, index) => (
      <div
        key={data[index]?.uid || `footer-slot-${index}`}
        className={className(index, children.length)}
      >
        {content}
      </div>
    ));

  if (isEditing) {
    const [metadata] = components;
    if (
      components.length === 1 &&
      isValidElement<{ children?: ReactNode }>(metadata) &&
      Children.count(metadata.props.children) === data.length
    ) {
      return cloneElement(metadata, {}, wrap(Children.toArray(metadata.props.children)));
    }
    return components;
  }

  return wrap(components);
}

export const Default = ({
  fields,
  params,
  page,
  rendering,
  componentMap,
  navigationLabel,
  logoLabel,
  homeLink,
}: GlobalFooterProps): JSX.Element | null => {
  // On a page it comes from the Footer partial design and can't be edited there, so Page
  // Builder hides it; authors edit it in the partial design.
  if (isHiddenInPageEditing(page)) {
    return null;
  }

  const isEditing = page.mode.isEditing;
  const datasource = getDatasource(fields);
  const logoField = getFieldValue(datasource?.Logo);
  const logoAlt = typeof logoField?.value?.alt === 'string' ? logoField.value.alt : '';
  const contactRendering = withSimpleContactBlocks(rendering);

  // Empty placeholders must not add markup to the published page; Page Builder always gets
  // them so authors can add renderings. Each key is dynamic so it is unique to this rendering.
  const toPlaceholders = (prefixes: string[]) =>
    prefixes.map((prefix) =>
      isEditing || hasPlaceholderContent(rendering, prefix) ? (
        <AppPlaceholder
          key={prefix}
          page={page}
          componentMap={componentMap}
          name={`${prefix}-${params.DynamicPlaceholderId}`}
          rendering={prefix === 'footer-col1' ? contactRendering : rendering}
          render={
            prefix === 'footer-col1'
              ? (components, data) => renderContactContent(components, data, isEditing)
              : prefix === 'footer-col2'
                ? (components, data) =>
                    renderPlaceholderChildren(components, data, isEditing, (index, count) =>
                      index === count - 1
                        ? 'pb-[calc(var(--aha-spacing-inset-xl)*2)]'
                        : 'mb-(--aha-space-24) md:mb-aha-spacing-gap-2xl pb-aha-spacing-inset-xl'
                    )
                : prefix === 'footer-row1'
                  ? (components, data) =>
                      renderPlaceholderChildren(components, data, isEditing, (index, count) =>
                        `${index === 0 ? 'pt-aha-spacing-inset-4xl' : ''}${
                          index > 0 && data[index]?.componentName === 'ImageList'
                            ? ' mt-aha-spacing-inset-4xl'
                            : ''
                        }${
                          index < count - 1
                            ? ' mb-aha-spacing-gap-4xl lg:mb-0 lg:me-aha-spacing-gap-4xl'
                            : ''
                        }`.trim()
                      )
                  : prefix === 'footer-row2'
                    ? (components, data) =>
                        renderPlaceholderChildren(components, data, isEditing, (index, count) =>
                          [
                            index === 0 && 'mt-aha-spacing-inset-3xl',
                            index === count - 1 && 'pb-aha-spacing-inset-4xl',
                          ]
                            .filter(Boolean)
                            .join(' ')
                        )
                    : undefined
          }
        />
      ) : null
    );

  // The whole field goes through, metadata included, so Page Builder can edit it inline.
  const footerProps: FooterUIProps = {
    id: params.RenderingIdentifier || undefined,
    className: params.styles?.trim() || undefined,
    LogoField: logoField,
    heading: getFieldValue(datasource?.Heading),
    navigationLabel,
    logoLabel: logoLabel ?? logoAlt,
    homeLink: homeLink ?? { href: '/' },
    DescriptionField: getFieldValue(datasource?.Description),
    TopColumns: toPlaceholders(COLUMN_PLACEHOLDERS),
    BottomRows: toPlaceholders(ROW_PLACEHOLDERS),
    isEditing,
  };

  return (
    <>
      {isEditing && !datasource && (
        <span className="is-empty-hint">Missing Global Footer Datasource</span>
      )}
      <GlobalFooter {...footerProps} />
    </>
  );
};
