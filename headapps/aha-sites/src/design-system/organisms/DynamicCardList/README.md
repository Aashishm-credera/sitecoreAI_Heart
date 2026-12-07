# Dynamic Card List

Frontend implementation of [248433](https://dev.azure.com/aha-bt/SitecoreAI/_workitems/edit/248433).
Import from `@/design-system/organisms/DynamicCardList`. Storybook: **Organisms / Dynamic Card List**.

## Integration boundary

`DynamicCardItem` is a frontend view model following `CardListUIProps`, not a new CMS contract.
It accepts whole SDK text fields, an `image` slot, rendering `id`/`className`, and editing mode.
The repository has no Dynamic Card List datasource or source-template IDs. The calling rendering
must resolve source templates using the actual backend contract and unwrap fields using existing
`getFieldValue`. No datasource, fetch, schema, API or component registration is added here.

| Source discriminator                                  | Version | Metadata fields                        |
| ----------------------------------------------------- | ------- | -------------------------------------- |
| `page`: Tool/Research/Infographic/Statistics/Resource | 1       | None                                   |
| `page`: Article/Story/American Heart News             | 2       | PublicationDateField, ReadingTimeField |
| `External News` (247518)                              | 2       | PublicationDateField, ReadingTimeField |
| `page`: Health Guide                                  | 3       | UpdatedDateField                       |
| `Events` (247515)                                     | 4       | EventDateTimeField, EventLocationField |
| `Video Stream` (247516)                               | 5       | DurationField                          |
| `Podcast` (247517)                                    | 6       | DurationField                          |

All four linked source-template requirements and ticket Screens versions 1–6 were inspected in
Azure DevOps. Template identity must not be inferred from a page tag or the presence of a URL.
External News retains its authored Article/Story/American Heart News label. `LabelField` supports
localized labels. Metadata fields contain localized display text including prefixes/units, e.g.
`Updated December 2, 2026`, `5 min read`. Authored event time zones are not converted.

As with the existing Card List, pass SDK `NextImage` in the `image` slot. The calling rendering
should use existing `getImageAlt`, `getFocalPointStyle` and media validation helpers. Empty/null alt
must render as `alt=""`; meaningful authored alt stays intact. The design system's lint boundary
forbids importing Sitecore rendering adapters, so those helpers remain in the caller. Fixtures use
real SDK `NextImage` with empty alt; no production image or placeholder description is invented.

Resolve the General Link to the shared `ActionTarget`; the component validates it again. Native
button click supports Enter/Space. Same-tab navigation uses `location.assign`; new-tab navigation
uses `open` with `noopener,noreferrer`. External-domain configuration requires `isExternalDomain:
true` and `ExternalDomainDescriptionField` from the shared Accessibility Fields item. QA fixtures
use “Opens external domain”; production has no hardcoded English description. Empty descriptions
produce no dangling ARIA reference and require correction by the caller's content validation.

Modal targets expose `aria-haspopup="dialog"` and reuse `aha:open-modal` with a caller-provided
`modalId`. Version 5 only accepts modal actions or a client-side `onVideoRequest` callback for
future 245622 integration. No modal/player/provider embed or invented modal identifier is shipped.
Missing actions leave readable disabled controls; unknown sources/empty titles are omitted.
Editing mode shows a content hint and prevents navigation.

## Design and layout

The supplied [Cards frame](https://www.figma.com/design/fcKOSBBGfGT8JzmNrqRTBn/?node-id=528-15447)
defines the shared surface/effects. The same ↳ Card page's **Card - Media + Content** frame
(`1119:47739`) defines the dynamic variants and listing layouts. Existing v2 tokens supply spacing,
typography, radii, colors and shadows. Dynamic cards use Header XS / Body SM, with 16px
body/metadata on S content cards; compact S listings retain 14px. Horizontal cards use Header SM /
Body MD, with 16px metadata on S and 14px above S. Figma uses 1.4 line-height for card text;
the V2 export has no matching primitive, so this value is local to these cards. Horizontal titles
use the V2 1.3 line-height primitive. The component and its heading/description use V2 tokens,
without legacy typography atoms or transition variables. The actual Figma focus effect has 2px white and 4px total red spreads, with a
1px vertical soft inner shadow, matching `shadow-ahav2-card-focus`. The annotation describes a 1px
gap; this implementation follows the actual effect and existing token.

| `layout`                              | S (<480)                               | M (480+)     | L (1024+) / XL (1600+) |
| ------------------------------------- | -------------------------------------- | ------------ | ---------------------- |
| `{style:'content',columns:3}`         | 1                                      | 1            | 3                      |
| `{style:'content',columns:4}`         | 1                                      | 1            | 4                      |
| `{style:'event-finder-news-listing'}` | 1, image top-right 80px, label outside | 2            | 4                      |
| `{style:'horizontal',columns:1}`      | 1 stacked                              | 1 horizontal | 1 horizontal           |
| `{style:'horizontal',columns:2}`      | 1 stacked                              | 1 horizontal | 2 horizontal           |

These are resolved frontend styling options; no unverified `params.styles` names are mapped.
Horizontal `imagePosition` supports left/right. The 260px media width uses Tailwind's standard
`w-65` because there is no corresponding semantic token. Text wraps without clamps. The existing
Label atom uses legacy tokens and different sizing, so these labels use the current v2 tokens and
the matching registered external/play icons.

Story fixtures bundle the original photographs exported from Figma's populated Article, Story,
and Video examples (`2164:203986`, `2164:204000`, `2164:204014`): kayaking, family at the beach,
and a glass of water. The JPEG bytes are stored in `stories/assets/`; no expiring Figma URL or
black image fixture is used. The S example has an inconsistent Article label on the Story and an
extra punctuation mark; fixtures consistently use the desktop copy across breakpoints.
The story container uses V2 responsive grid margins and the existing 1600px XL width cap.

## Storybook

Nine stories keep the catalog short: **Playground**, **Small**, **Medium**, **Large**, **Extra Large**,
**All Presentations**, **Hover**, **Pressed**, and **Keyboard Focus**. The four sizes use the existing
390/768/1280/1600px viewport presets. Playground controls switch layout, sample cards, count,
horizontal image position, heading, and description visibility. Its default matches the populated
Figma content layout with the original three photographs. The preview uses the actual component;
no alternate card styling or application configuration is introduced.

## Verification

Unit tests cover presentation selection, missing content, safe actions, metadata, native semantics,
ARIA references, decorative imagery/icons and layout configuration. Storybook interaction tests
cover actual Enter/Space activation, tab/shift-tab order and focused external descriptions.
Modal/video behavior is left to future stories. Responsive stories use existing S/M/L/XL presets.

Validation completed: production app build, Storybook build, TypeScript, app lint (8 existing
warnings), 39 component unit tests and 9 focused Storybook browser tests. Responsive examples assert the
actual 390/768/1280/1600px viewport widths, grid/card/media dimensions, gutters, padding, title/body/
metadata typography, loaded decorative photos and no overflow. Playground checks cover three/four-column
content, compact listings, and horizontal cards with one/two columns and right-side images at all
four presets (20 layout/width combinations), plus all card samples and description visibility.
An additional Chromium sweep found no overflow across 55 layout/width combinations, from 320px
to 1920px, including both sides of every breakpoint. Rendered content screenshots were compared with the populated Figma frames; browser text metrics
produce small fractional-pixel height differences from Figma's rounded text boxes.

The earlier full unit run reports 2,693 passes and 7 unrelated failures in the existing icon gallery,
registry, playground and SVG inventory tests (the inventory has 51 pictoral entries versus 102
expected). Those files were not changed.
