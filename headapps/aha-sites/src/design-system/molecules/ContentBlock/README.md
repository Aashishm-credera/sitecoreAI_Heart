# Content Block variants

| Export                         | Presentation                                                      | Tokens                                               |
| ------------------------------ | ----------------------------------------------------------------- | ---------------------------------------------------- |
| `ContentBlock` / `SimpleBlock` | Compact heading and description, including footer contact details | Original AHA tokens assigned to the footer reference |
| `Default`                      | Media beside content on desktop, above content on tablet/mobile   | V2                                                   |
| `HeroImageBanner`              | Large image with overlaid text and actions                        | V2                                                   |
| `ImageBanner`                  | Compact image with overlaid text and one action                   | V2                                                   |

## Default: Media + Content

Reference: [Figma 293:7156](https://www.figma.com/design/fcKOSBBGfGT8JzmNrqRTBn/?node-id=293-7156).
The component imports no stylesheet. Tailwind utilities consume the semantic export in
`src/design-system/tokens/v2/generated/tokens.css`, already loaded by the application and Storybook.

| Element           | V2 token / utility                                                                                                |
| ----------------- | ----------------------------------------------------------------------------------------------------------------- |
| Block padding     | `container/block-x`, `container/block-y` — 16px on mobile, 32px on tablet, 64px on desktop                        |
| Image/content gap | `layout/media-gap` — 16 / 24 / 112px                                                                              |
| Text/actions gap  | `layout/actions-gap` — 24px on mobile, 32px from tablet                                                           |
| Heading/body gap  | `stack/xs` — 8px                                                                                                  |
| Heading           | `text-ahav2-header-lg` — 28px on mobile, 32px from tablet                                                         |
| Description       | `text-ahav2-body-lg` — 18px on mobile, 20px from tablet                                                           |
| Text colour       | `text/primary`                                                                                                    |
| Image             | `aspect-ahav2-4-3`, `rounded-ahav2-lg`                                                                            |
| Block corners     | `rounded-ahav2-lg`                                                                                                |
| Buttons           | V2 label, spacing, shape, colour and focus tokens; primary/secondary presentation shared with the banner variants |

The 1408px maximum block width and 480px desktop media column remain layout geometry; the V2
export has no corresponding width tokens. Breakpoints remain 480, 1024 and 1600px. Below 1024px,
media precedes copy. Buttons stack below 480px and wrap in a row from tablet. Text wraps and grows
the component without truncation.

### CMS configuration

`imagePosition`, `background` and `className` remain supported. These classes also work when Page
Builder updates them without rerendering:

| CMS style class                           | Behaviour                            |
| ----------------------------------------- | ------------------------------------ |
| `content-alignment-left`                  | Content left, image right on desktop |
| `content-block-background-color-grey`     | V2 `surface/canvas/subtle`           |
| `content-block-background-color-tertiary` | V2 `surface/canvas/muted`            |
| No background class                       | V2 `surface/canvas/default`          |

CTA variants support primary, secondary, tertiary and link styles on the light content surface.
CMS General Link fields retain the existing SDK link renderer and inline editing placeholder.
Actions without a link remain native buttons. Both receive the local V2 presentation from
`default-button-styles.ts`; shared button atoms and other components keep their own presentation.

### Field and editing boundary

The Sitecore adapter in `components/features/PageContent/AhaContentBlock` validates datasource
presence and sanitizes description HTML. Direct design-system consumers must also supply sanitized
rich text. `DefaultProps` accepts SDK image, heading and description fields, optional actions,
heading hierarchy, focal point, editing state, identifier and caller classes.

SDK `Text`, `RichText` and `Image` retain field metadata. Empty published fields are omitted;
editing retains empty authored field surfaces. Descriptions keep paragraphs, lists, numbered
badges and accessible inline links. Images retain alt text and approved media attributes. Unsafe
media and CTA destinations are omitted.

## Verification

Run from `headapps/aha-sites`:

```sh
npm run test -- src/design-system/molecules/ContentBlock
npm run test:storybook -- src/design-system/molecules/ContentBlock
npm run lint
npm run build
```

The Default stories cover four viewport presets, long-copy wrapping, native keyboard activation,
V2 type and image shape, live CMS alignment/background changes, and link/button colours and focus.
