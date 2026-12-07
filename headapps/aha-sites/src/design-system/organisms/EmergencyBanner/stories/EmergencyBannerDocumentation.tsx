const docClasses =
  'mx-auto grid max-w-5xl gap-aha-spacing-gap-lg p-aha-spacing-inset-xl text-aha-text-default-primary [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-bold [&_pre]:overflow-auto [&_pre]:rounded-aha-radius-md [&_pre]:bg-aha-surface-default-secondary [&_pre]:p-aha-spacing-inset-md [&_td]:border [&_td]:border-aha-border-default-secondary [&_td]:p-aha-spacing-inset-sm [&_th]:border [&_th]:border-aha-border-default-secondary [&_th]:p-aha-spacing-inset-sm';

export function EmergencyBannerDocs() {
  return (
    <article className={docClasses}>
      <h1>Emergency Banner</h1>
      <p>
        A sitewide warning above utility navigation. The complete message wraps, the banner scrolls
        with the page, and the action opens a new tab or requests a dialog. Dismissal lasts for the
        current tab session.
      </p>
      <h2>Usage</h2>
      <pre>
        <code>{`import { EmergencyBanner } from '@/design-system/organisms/EmergencyBanner';

<EmergencyBanner
  enabled={true}
  icon="interface/alerts-feedback/alert-triangle"
  message="Wildfire emergency: Get safety information and lorem ipsum"
  action={{ kind: 'link', href: 'https://www.heart.org/safety' }}
/>`}</code>
      </pre>
      <h2>TypeScript API</h2>
      <table>
        <caption className="sr-only">Emergency Banner properties</caption>
        <thead>
          <tr>
            <th scope="col">Property</th>
            <th scope="col">Type and behavior</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">enabled (required)</th>
            <td>boolean. Maps the heart.org site-level switch; only true renders the banner.</td>
          </tr>
          <tr>
            <th scope="row">message (required)</th>
            <td>string | null. Required plain text; null or blank messages render nothing.</td>
          </tr>
          <tr>
            <th scope="row">action (required)</th>
            <td>
              Either {'{ kind: "link", href: string | null, ariaHasPopup?: false }'} or{' '}
              {'{ kind: "dialog", onOpenDialog: () => void, ariaHasPopup?: "dialog" }'}. Mixed
              configurations are compile-time errors. Null/blank link destinations render nothing.
              Modal triggers announce dialog; ordinary navigation has no popup. The{' '}
              {'{ kind: "text" }'} action renders a notice without a link or chevron.
            </td>
          </tr>
          <tr>
            <th scope="row">icon (required)</th>
            <td>
              IconName | null. No default icon. Missing or unregistered icons omit the banner; the
              adapter resolves approved Sitecore SVG media to registered icons.
            </td>
          </tr>
          <tr>
            <th scope="row">dismissible</th>
            <td>
              boolean, default true. False removes the dismiss control. Session dismissal still
              applies.
            </td>
          </tr>
          <tr>
            <th scope="row">dismissText</th>
            <td>
              string | null from the global dictionary; null/blank falls back to “Dismiss”. Visible
              on tablet and desktop. This is not a banner-authored field.
            </td>
          </tr>
          <tr>
            <th scope="row">dismissAccessibleLabel</th>
            <td>
              string, default “Dismiss emergency notice”. Must include dismissText; otherwise
              visible text is used.
            </td>
          </tr>
          <tr>
            <th scope="row">regionLabel</th>
            <td>
              Localized landmark name, default “Emergency notice”. Use distinct names for multiple
              preview instances; this is integration copy, not a banner authoring field.
            </td>
          </tr>
          <tr>
            <th scope="row">id / className</th>
            <td>
              Optional strings for an anchor identifier and layout hooks. Preserve focus, contrast,
              wrapping, and non-sticky placement.
            </td>
          </tr>
        </tbody>
      </table>
      <p>
        Only the Figma Warning presentation is supported. No extra severity, size, background,
        title, or animation options. Unsafe destinations render nothing. React escapes strings; no
        HTML is interpreted.
      </p>
      <h2>Reuse and design tokens</h2>
      <p>
        BaseButton Button supplies navigation, URL validation, secure new-tab attributes, and the
        trailing decorative icon. ButtonAction supplies dialog and dismiss controls. AhaIcon
        supplies registered Figma glyphs; cn supplies class composition. The reusable link validator
        isSafeButtonHref is reused.
      </p>
      <p>
        Tailwind utilities reference existing AHA typography, icon size, radius, spacing,
        inverse-text, border-focus, surface-default-primary, and transition-control tokens. The
        banner surface uses the v2 surface-brand-secondary token (#096084). Figma’s hover (#0d4f6c)
        and transition B have no token yet, so the banner scopes the exact inspected hover color and
        250ms cubic-bezier(0.22, 0.72, 0.22, 1) B timing without changing shared tokens. Transition
        A uses the existing 90ms control tokens.
      </p>
      <h2>Responsive behavior</h2>
      <p>
        Use the viewport toolbar at 390, 768, 1280, and 1600px. Also check 320/360px reflow.
        Tablet/desktop center the message with equal outer grid tracks. Mobile hides the trailing
        chevron and visible dismiss copy. Text always wraps; the mobile close target is 44px and
        tablet/desktop controls are at least 24px.
      </p>
      <p>
        Figma’s compact examples show 42px mobile and 34px tablet heights, conflicting with the
        annotated 44px mobile target and a 24px tablet target. The implementation grows to preserve
        usable targets and complete text. Those dimensional differences need design review.
      </p>
      <h2>Accessibility and interaction</h2>
      <p>
        A named section makes the notice discoverable without repeatedly announcing static content
        as a live alert. Enter and Space activate controls. Icons are decorative. Dialog mode
        exposes aria-haspopup=&quot;dialog&quot;; the integration owns modal labeling, Escape, focus
        trapping, and focus return.
      </p>
      <p>
        Focus follows the visible Emergency Link / Primary Focused variant: the shared red
        border-focus outline surrounds a light surface-default-primary separator and a 2px offset.
        Figma’s green inner offset is a placeholder and is rendered as the banner surface, never
        green. The older local family description specifies white inset focus and conflicts with
        this explicit variant; the visible variant and requested red focus take precedence. Hover
        uses transition A; dismissal slides upward with B, becomes inert while exiting, and is
        immediate with reduced motion. Forced-color focus uses system Highlight.
      </p>
      <h2>Usage guidelines</h2>
      <p>
        Do mount one banner above utility navigation on user-facing pages and use concise,
        actionable copy. Localize both dismiss labels together. Do not make it sticky, truncate
        text, inject HTML, use it for promotions, or add decorative motion. Gallery contains
        supported configurations; Playground Controls edit the actual component.
      </p>
      <h2>Session behavior</h2>
      <p>
        The sessionStorage key is aha:emergency-banner:dismissed. Mounted instances share dismissal.
        Storage denial falls back to memory for client navigation; reload persistence cannot be
        guaranteed when storage is denied. Server output is deterministic; an already dismissed
        banner disappears during hydration. Mount once in a shared layout to minimize that exposure.
      </p>
    </article>
  );
}

const authoringRows = [
  [
    'MessageDetails.targetItem.Message',
    'Required message from the referenced Emergency Message. Supplies the visible link text, preserving Sitecore inline editing metadata. Blank messages are omitted outside Page Builder.',
  ],
  [
    'MessageDetails.targetItem.Link',
    'Optional General Link. The message remains visible when no safe destination is configured. Authored targets, query strings, and anchors are preserved; new-tab links use noopener noreferrer. Link text may be empty.',
  ],
  [
    'MessageDetails.targetItem.Icon',
    'Resolve the Icon item URL through getIconName and the registered design-system icons, including legacy aliases. Missing or unrecognized references use the default warning icon instead of hiding the notice.',
  ],
  [
    'HideDismissButton',
    'Checkbox on the banner datasource. True or serialized "1" removes the dismiss control.',
  ],
  [
    'Global dictionary: dismiss',
    'Uses the site dictionary phrase, with Dismiss as the published fallback. Missing phrases show a hint in Page Builder.',
  ],
];

export function EmergencyBannerBackendRendering() {
  return (
    <article className={docClasses}>
      <h1>Backend Rendering</h1>
      <p>
        The Sitecore EmergencyBanner Default rendering maps the Message Details reference to the
        existing Warning presentation. The rendering datasource selects an Emergency Message and
        controls dismissal visibility.
      </p>
      <table>
        <caption className="sr-only">Emergency Banner authoring model</caption>
        <thead>
          <tr>
            <th scope="col">Backend field</th>
            <th scope="col">Frontend behavior</th>
          </tr>
        </thead>
        <tbody>
          {authoringRows.map(([source, mapping]) => (
            <tr key={source}>
              <th scope="row">{source}</th>
              <td>{mapping}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>Editing</h2>
      <p>
        Missing datasources or references show authoring hints. The banner is hidden when editing a
        page using the partial design, and remains available when editing the partial design or
        Design Library. Page Builder ignores session dismissal and its dismiss button does not hide
        the content.
      </p>
      <h2>Session dismissal</h2>
      <p>
        Dismissal uses sessionStorage for the current origin and browser tab. Navigation, reloads,
        and message changes keep it hidden. A fresh browser tab session shows the banner again. When
        storage is denied, dismissal survives client navigation in memory. The generic presentation
        still supports dialog callbacks for client integrations; the current backend supplies a
        General Link.
      </p>
    </article>
  );
}
