import { JSX } from 'react';
import { RichText, Text, type Field, type ImageField } from '@sitecore-content-sdk/nextjs';
import { sanitizeHeadingHtml } from '@/components/foundation/heading/heading-field';
import {
  firstWithValue,
  getPageLinkDestination,
  hasFieldValue,
} from '@/components/foundation/link/page-link';
import { getIconName } from '@/components/foundation/icon/icon-field';
import { resolveIconName, SitecoreIcon } from '@/design-system/design/icons';
import { DetailPageLinksList } from '@/design-system/molecules/DetailPageLinksList';
import type { DetailPageLinkItem } from '@/design-system/molecules/DetailPageLinksList';
import {
  PageLinkList,
  type PageLink,
  type PageLinkListVariant,
} from '@/design-system/organisms/PageLinkList';
import { getDatasource, getFieldValue } from '@/lib/component-props';
import type {
  LinkedPage,
  PageLinkFields,
  PageLinkListFields,
  PageLinkListProps,
} from './page-link-list.props';

type PageLinkListResults = NonNullable<PageLinkListFields['children']>['results'];

type CardField = Field<string> | ImageField;

const textOf = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

/** The molecule takes the final destination, with the querystring and anchor in the href. */
const resolveLink = (card: PageLinkFields, page?: LinkedPage | null) => {
  const destination = getPageLinkDestination(getFieldValue(card.Link)?.value, page?.url?.path);
  return destination && { value: destination };
};

const toDimension = (value: unknown) =>
  typeof value === 'string' || typeof value === 'number' ? value : undefined;

/** The molecule's image shape. Spreading the field keeps its metadata, so it stays editable. */
const toCardImage = (image: ImageField | undefined) =>
  image && {
    ...image,
    value: {
      src: textOf(image.value?.src),
      alt: textOf(image.value?.alt),
      width: toDimension(image.value?.width),
      height: toDimension(image.value?.height),
    },
  };

/** Without its editing metadata a field renders read-only in Page Builder. */
const readOnly = <T extends CardField>(field: T | undefined) =>
  field && { ...field, metadata: undefined };

/**
 * Without a Page Item the overrides are the link's only content, so Page Builder edits them
 * inline. With one, an empty override falls back to the Page Item's meta fields. Page Builder
 * shows a field's stored value, not a fallback, so those fields are read-only there and authors
 * edit the overrides in the Content Editor.
 */
const resolveText = (card: PageLinkFields) => {
  const page = card.PageItem?.targetItem;
  const title = getFieldValue(card.Title);
  const description = getFieldValue(card.Description);

  if (!page) {
    return { page, title: title ?? { value: '' }, description };
  }

  return {
    page,
    title: readOnly(firstWithValue(title, { value: textOf(page.PageTitle?.value) })) ?? {
      value: '',
    },
    description: readOnly(
      firstWithValue(description, { value: textOf(page.MetaDescription?.value) })
    ),
  };
};

/**
 * A card shows its Image, else its Icon, else the Page Item's social image, then the site's. The
 * Icon beats the fallbacks, which would otherwise always win.
 */
const resolveCard = (
  card: PageLinkFields,
  siteImage: ImageField | undefined
): DetailPageLinkItem => {
  const { page, title, description } = resolveText(card);
  const image = getFieldValue(card.Image);
  // An icon missing from the registry falls through to the fallback images.
  const icon = hasFieldValue(image)
    ? undefined
    : (resolveIconName(getIconName(getFieldValue(card.Icon)), null) ?? undefined);

  return {
    id: card.id,
    link: resolveLink(card, page),
    ariaLabel: textOf(getFieldValue(card.AriaLabel)?.value) || undefined,
    image: icon
      ? undefined
      : toCardImage(
          page
            ? readOnly(firstWithValue(image, getFieldValue(page.OpenGraphImage), siteImage))
            : image
        ),
    icon,
    title,
    description,
  };
};

const MISSING_DATASOURCE_HINT = (
  <span className="is-empty-hint">Missing Page Link List Datasource</span>
);

/**
 * The Page Links the link variants draw. A published link needs a destination and a title; Page
 * Builder keeps the rest so their fields can be filled in.
 */
const toPageLinks = (results: PageLinkListResults, isEditing: boolean): PageLink[] =>
  (results ?? []).flatMap((card) => {
    if (!card?.id) return [];

    const { page, title, description } = resolveText(card);
    const destination = getPageLinkDestination(getFieldValue(card.Link)?.value, page?.url?.path);
    if (!isEditing && (!destination || !textOf(title.value))) return [];

    const iconName = getIconName(getFieldValue(card.Icon));

    return [
      {
        id: card.id,
        title: <Text field={title} />,
        description:
          isEditing || hasFieldValue(description) ? <Text field={description} /> : undefined,
        // Global Nav Icon Links only. The registry's pictorial icons are monochrome, so they take
        // the token nearest Figma's #096084; an unknown icon renders nothing. Figma keeps the icon
        // at 40px, while the 2xl icon token runs 38px to 48px.
        image: iconName ? (
          <SitecoreIcon
            name={iconName}
            fallback={null}
            size="2xl"
            className="size-(--aha-space-40) text-aha-accent-foreground-sky"
          />
        ) : undefined,
        // Page Builder keeps a link without a destination so its fields stay editable.
        link: destination ?? { href: '#' },
        ariaLabel: textOf(getFieldValue(card.AriaLabel)?.value) || undefined,
      },
    ];
  });

/** The link variants share their datasource handling and differ only in the organism's variant. */
const renderLinkList = (
  variant: Extract<
    PageLinkListVariant,
    | 'FooterDefault'
    | 'FooterLinks'
    | 'GlobalFooterInlineLinks'
    | 'GlobalNavIconLinks'
    | 'GlobalNavExtLinks'
  >,
  { fields, params, page }: PageLinkListProps
): JSX.Element | null => {
  const isEditing = page.mode.isEditing;
  const datasource = getDatasource(fields);

  if (!datasource || Object.keys(datasource).length === 0) {
    return isEditing ? MISSING_DATASOURCE_HINT : null;
  }

  const pageLinks = toPageLinks(datasource.children?.results, isEditing);
  if (!isEditing && pageLinks.length === 0) return null;

  const heading = getFieldValue(datasource.Heading);
  const sanitizedHeading = sanitizeHeadingHtml(heading?.value);

  return (
    <PageLinkList
      variant={variant}
      id={params.RenderingIdentifier || undefined}
      className={params.styles?.trim() || undefined}
      heading={
        isEditing ? (
          <RichText tag="span" field={heading ?? { value: '' }} />
        ) : sanitizedHeading ? (
          <RichText tag="span" field={{ value: sanitizedHeading }} />
        ) : undefined
      }
      pageLinks={pageLinks}
    />
  );
};

/** Page Link List, Default variant: a heading over a grid of detail page cards. */
export const Default = ({ fields, params, page }: PageLinkListProps): JSX.Element | null => {
  const isEditing = page.mode.isEditing;
  const datasource = getDatasource(fields);

  if (!datasource || Object.keys(datasource).length === 0) {
    return isEditing ? MISSING_DATASOURCE_HINT : null;
  }

  const heading = getFieldValue(datasource.Heading);
  const sanitizedHeading = sanitizeHeadingHtml(heading?.value);
  const siteImage = getFieldValue(fields?.data?.siteSettings?.GlobalSocialFallbackImage);

  // A published card needs a destination and a title.
  const cards = (datasource.children?.results ?? [])
    .flatMap((card) => (card?.id ? [resolveCard(card, siteImage ?? undefined)] : []))
    .filter((card) => isEditing || (card.link && textOf(card.title.value)));

  // The heading and at least one card are required on the published page.
  if (!isEditing && (!sanitizedHeading || cards.length === 0)) {
    return null;
  }

  return (
    <DetailPageLinksList
      // Page Builder edits the authored value; the published page gets text, sup and sub only.
      heading={{ ...heading, value: isEditing ? (heading?.value ?? '') : sanitizedHeading }}
      cards={cards}
      isEditing={isEditing}
      id={params.RenderingIdentifier || undefined}
      className={params.styles?.trim() || undefined}
    />
  );
};

/**
 * Page Link List, Global Nav Icon Links variant: promo links in a mega menu column, each with its
 * Page Link's Icon in a tile, a title and a description.
 */
export const GlobalNavIconLinks = (props: PageLinkListProps): JSX.Element | null =>
  renderLinkList('GlobalNavIconLinks', props);

/** Page Link List, Global Nav Ext Links variant: boxed links with a description and an icon. */
export const GlobalNavExtLinks = (props: PageLinkListProps): JSX.Element | null =>
  renderLinkList('GlobalNavExtLinks', props);

/** FooterDefault is a flat list, separate from the existing card-grid Default variant. */
export const FooterDefault = (props: PageLinkListProps): JSX.Element | null =>
  renderLinkList('FooterDefault', props);

/** FooterLinks groups regular-weight links under a titled footer heading. */
export const FooterLinks = (props: PageLinkListProps): JSX.Element | null =>
  renderLinkList('FooterLinks', props);

/** GlobalFooterInlineLinks is the wrapping policy-link row in the footer's legal region. */
export const GlobalFooterInlineLinks = (props: PageLinkListProps): JSX.Element | null =>
  renderLinkList('GlobalFooterInlineLinks', props);
