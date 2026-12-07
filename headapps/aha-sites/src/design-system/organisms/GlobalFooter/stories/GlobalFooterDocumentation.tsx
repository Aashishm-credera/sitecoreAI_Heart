import {
  SitecoreProviderReactContext,
  noopLoadImportMap,
  type ComponentMap,
  type ComponentRendering,
} from '@sitecore-content-sdk/nextjs';
import { FOCUS_RING } from '@/design-system/lib/focus-ring';
import * as AhaContentBlock from '@/components/features/PageContent/AhaContentBlock/AhaContentBlock';
import { Default } from '@/components/features/Navigation/GlobalFooter/GlobalFooter';
import { fixturePage, footerExample, footerLogo } from './footer.fixtures';

const slots = [
  ['footer-col1', 'Contact', '<p><a href="/contact">Contact our team</a></p>'],
  ['footer-col2', 'Explore', '<p><a href="/health">Health information</a></p>'],
  [
    'footer-col3',
    'For Women and Business',
    '<strong>Audience resources supplied by Sitecore.</strong>',
  ],
  ['footer-col4', 'For Communities and Education', 'Community resources supplied by Sitecore.'],
  ['footer-row1', 'Policies', '<p><a href="/privacy">Privacy policy</a></p>'],
  ['footer-row2', 'Legal information', 'Copyright example supplied by Sitecore.'],
] as const;

const fields = {
  Heading: { value: 'American Heart Association resources' },
  Logo: { value: footerLogo.value ?? {} },
  Description: { value: 'Together, we advance health & hope for every heart.' },
};
const rendering: ComponentRendering = {
  componentName: 'GlobalFooter',
  dataSource: '{GLOBAL-FOOTER-DATASOURCE-ID}',
  fields,
  params: { DynamicPlaceholderId: '1' },
  placeholders: Object.fromEntries(
    slots.map(([name, heading, content], index) => [
      `${name}-{*}`,
      [
        {
          componentName: 'AhaContentBlock',
          uid: `footer-example-${index}`,
          dataSource: `{CONTENT-BLOCK-${index}-DATASOURCE-ID}`,
          // The Footer partial design authors its content blocks with the Simple Block variant.
          params: { FieldNames: 'SimpleBlock' },
          fields: { Heading: { value: heading }, Description: { value: content } },
        },
      ],
    ])
  ),
};
// The same AhaContentBlock implementation used by the application's generated map.
// Each child's real fields are consumed by AppPlaceholder; no UID-to-preview substitution.
const componentMap: ComponentMap = new Map([['AhaContentBlock', AhaContentBlock]]);

export function GlobalFooterDocumentation() {
  return (
    <main className="mx-auto grid max-w-4xl gap-aha-spacing-gap-2xl p-aha-spacing-inset-xl text-body-md text-aha-text-default-primary">
      <h1 className="text-heading-md">Global Footer usage</h1>
      <section className="grid gap-aha-spacing-gap-md">
        <h2 className="text-heading-sm">Composition and responsive behavior</h2>
        <p>
          GlobalFooter composes four ordered columns and two lower rows. Below 480px it uses one
          column; from 480px it uses two columns with audience groups across the full width; from
          1024px it uses four columns. The 1600px breakpoint changes token spacing. Audience groups
          are Nav Link List renderings (Default variant) with a Primary Link.
        </p>
        <p>
          Use the Mobile, Tablet, Desktop and Large Desktop stories to compare the 390, 768, 1280
          and 1600px Figma frames. Gallery also covers breakpoint boundaries. Content and images
          come from the caller or Sitecore.
        </p>
      </section>
      <section className="grid gap-aha-spacing-gap-md">
        <h2 className="text-heading-sm">Accessibility</h2>
        <ul className="list-disc pl-aha-spacing-inset-xl">
          <li>
            Tab and Shift+Tab move through visible links, actions and accordion headers in reading
            order. Headings and text are not Tab stops; screen readers read them in place, with
            their heading and paragraph semantics.
          </li>
          <li>
            At mobile and tablet widths, Enter or Space toggles each audience group independently.
            Expanded links enter the Tab order; collapsed links are hidden. At desktop widths all
            audience links are visible and the toggle buttons are hidden.
          </li>
          <li>
            Expanded audience groups use the light gray surface and large corner radius; the heading
            and links share one card. The prototype specifies a 150 ms ease-out dissolve, disabled
            when reduced motion is requested. Resizing moves focus from a hidden toggle or closing
            group to its visible counterpart.
          </li>
          <li>
            Column 2 parent links are h2 headings; audience parent links are h3 headings. Social
            names should identify the organization and destination, such as “American Heart
            Association on Instagram”.
          </li>
          <li>
            Every action uses the existing focus color and spacing tokens. Provide meaningful
            localized navigation, heading, logo and link labels.
          </li>
          <li>
            The logo is a Tab stop only when a homepage link is supplied, through its anchor.
            Without one it is an image, named by its alternative text for screen readers.
          </li>
          <li>
            The organism defaults to a div because Layout.tsx already supplies the footer outside
            main. Standalone examples opt into a footer landmark with the as prop.
          </li>
        </ul>
      </section>
      <BackendInstructions />
    </main>
  );
}

function BackendInstructions() {
  return (
    <section className="grid gap-aha-spacing-gap-md">
      <h2 className="text-heading-sm">Sitecore setup</h2>
      <ol className="list-decimal space-y-2 pl-aha-spacing-inset-xl">
        <li>
          Use the existing Global Footer datasource template with Heading (Single-Line Text), Logo
          (Image) and Description (Multi-Line Text). Its serialized template is under
          Feature/AHA/Navigation/Global Footer. Translate Heading and Description and provide
          meaningful image alternative text.
        </li>
        <li>
          Keep the existing rendering adapter in{' '}
          <code>src/components/features/Navigation/GlobalFooter/GlobalFooter.tsx</code>. The
          design-system organism accepts <code>LogoField</code>, <code>DescriptionField</code>,
          <code>TopColumns</code> and <code>BottomRows</code>; it does not own component
          registration or SDK placeholders.
        </li>
        <li>
          Use the existing Global Footer rendering and its six dynamic placeholder settings. Their
          keys are <code>footer-col1-{'{*}'}</code> through <code>footer-col4-{'{*}'}</code> and
          <code>footer-row1-{'{*}'}</code> through <code>footer-row2-{'{*}'}</code>. Keep{' '}
          <code>DynamicPlaceholderId</code> in rendering parameters. The adapter requests each slot
          as its prefix followed by that identifier, for example <code>footer-col1-1</code>. Allow
          registered child renderings in the corresponding placeholder settings.
        </li>
        <li>
          Add GlobalFooter to a shared footer partial design in <code>headless-footer</code>, assign
          the datasource, and include that partial design in the site&apos;s page design. Layout.tsx
          already owns this outer footer landmark.
        </li>
        <li>
          Add child renderings in display order, assign their own datasources, publish the items and
          verify Page Builder plus the published page. Empty published slots are omitted; editing
          exposes all six slots when editing the partial design or in Design Library. The footer is
          hidden while editing an ordinary page, matching the current backend behavior.
        </li>
        <li>
          In <code>footer-col1</code>, add the National Center, Customer Service and Hours as
          consecutive <code>AhaContentBlock</code> renderings, followed by the Contact and Donate
          <code>BaseButton</code> renderings. The adapter uses the same contact layout as the
          desktop/mobile stories: the first two details share a mobile row, further details stack,
          and adjacent buttons wrap on mobile and stack at their content width on larger screens.
          Child rendering chromes and field metadata remain available in Page Builder. Use the
          Secondary variant for Contact and Default for Donate, with its authored heart icon and
          button-icon-right style.
        </li>
      </ol>
      <pre className="overflow-x-auto rounded-aha-radius-sm bg-aha-surface-default-secondary p-aha-spacing-inset-md text-body-sm">
        <code>{`import { Default as GlobalFooterRendering } from
  '@/components/features/Navigation/GlobalFooter/GlobalFooter';

// SDK rendering props carry page, rendering, componentMap, fields and params.
<GlobalFooterRendering
  {...sdkProps}
  navigationLabel={localizedFooterNavigationLabel}
  logoLabel={localizedHomeLabel}
  homeLink={{ href: localizedHomeUrl }}
/>`}</code>
      </pre>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-body-sm [&_th]:p-aha-spacing-inset-sm [&_td]:p-aha-spacing-inset-sm">
          <caption className="text-left font-bold">Datasource fields</caption>
          <thead>
            <tr>
              <th scope="col">Field</th>
              <th scope="col">Sitecore type</th>
              <th scope="col">Purpose</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">Heading</th>
              <td>Single-Line Text</td>
              <td>Invisible H2 at the start of the footer, read by screen readers</td>
            </tr>
            <tr>
              <th scope="row">Logo</th>
              <td>Image</td>
              <td>Brand artwork with alternative text</td>
            </tr>
            <tr>
              <th scope="row">Description</th>
              <td>Multi-Line Text</td>
              <td>Brand statement</td>
            </tr>
          </tbody>
        </table>
      </div>
      <ul className="list-disc pl-aha-spacing-inset-xl">
        {slots.map(([name, heading]) => (
          <li key={name}>
            <code>{name}</code>: {heading}
          </li>
        ))}
      </ul>
      <p>
        The adapter accepts both flat SDK fields and GraphQL fields under fields.data.datasource
        with jsonValue wrappers. Optional navigationLabel, logoLabel and homeLink props provide
        localized accessibility configuration and a homepage destination from the integration layer.
        These are not additional fields on the current backend template. Without a logoLabel, the
        image alt text is used. RenderingIdentifier and styles are optional rendering parameters.
      </p>
      <p>
        The Backend Rendering story below uses the registered AhaContentBlock adapter under
        components/features/PageContent/AhaContentBlock. Its datasource fields are Heading
        (Single-Line Text), Description (Rich Text), Image (Image) and Link (General Link). It
        demonstrates actual SDK placeholder rendering with the same adapter as Sitecore preview.
        AhaContentBlock does not implement footer accordions, social links or partner marks. For the
        complete Gallery composition, expose the footer-specific presentation components through
        field-mapping adapters in the existing components/features structure and register them
        before adding them to allowed controls. Their React slots are not CMS fields.
      </p>
      <p>
        These instructions describe the integration contract. This change does not provision or
        publish Sitecore items. It reuses the current adapter, datasource fields, dynamic
        placeholder conventions and partial-design rules.
      </p>
      <p>
        Empty CMS slots stay empty in preview and published pages. The full Desktop story contains
        illustrative navigation, social links, audience groups, partner marks and legal copy; those
        fixtures are never used as fallback production content. The backend team owns the remaining
        renderings, datasources, destinations and media. Keep line breaks and telephone links in the
        authored Description Rich Text to reproduce the story&apos;s contact copy.
      </p>
    </section>
  );
}

export function GlobalFooterBackendExample() {
  return (
    <>
      <main className="grid gap-aha-spacing-gap-xl p-aha-spacing-inset-xl text-body-md text-aha-text-default-primary">
        <h1 className="text-heading-md">Backend rendering contract</h1>
        <BackendInstructions />
        <details>
          <summary className={`cursor-pointer text-label-md font-bold ${FOCUS_RING}`}>
            Layout Service example used by the preview
          </summary>
          <pre className="overflow-x-auto whitespace-pre-wrap bg-aha-surface-default-secondary p-aha-spacing-inset-md text-body-sm">
            <code>{JSON.stringify(rendering, null, 2)}</code>
          </pre>
        </details>
      </main>
      <footer>
        <SitecoreProviderReactContext.Provider
          value={{ page: fixturePage, componentMap, loadImportMap: noopLoadImportMap }}
        >
          <Default
            navigationLabel={footerExample.navigationLabel}
            logoLabel={footerExample.logoLabel}
            homeLink={footerExample.homeLink}
            fields={fields}
            params={{ DynamicPlaceholderId: '1' }}
            rendering={rendering}
            page={fixturePage}
            componentMap={componentMap}
          />
        </SitecoreProviderReactContext.Provider>
      </footer>
    </>
  );
}
