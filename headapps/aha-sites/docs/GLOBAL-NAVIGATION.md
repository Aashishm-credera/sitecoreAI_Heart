# Global Navigation: what exists, and which ticket it belongs to

Branch `feature/244983-fe-global-navigation`, on top of `develop`.
Everything below is **front end, design-system level**: React components, Storybook stories and
tests. There are **no Sitecore renderings, templates, placeholders or serialized items** in this
branch. The BE tickets are untouched.

To see it: `npm run storybook` → **Organisms / Global Navigation**, **Organisms / Page Link List**, **Molecules / Card**,
**Atoms / Action Link**, **Atoms / Skip Link**.

**Scope.** This branch covers the Global Navigation: its Global Nav Mega Menus, its mobile drawer,
and the Page Link List Global Nav variants, plus the Domain Dropdown (244987). The two
exceptions are Card, which the mega menu needs, and the mobile language level. Not covered:

- the Utility Navigation bar itself and the Language Switcher dropdown;
- the footer variants of Page Link List (Default, designed as the Global Footer Links, and Global
  Footer Inline Links), which go with the Global Footer;
- the Emergency Banner.

---

## 1. Sprint tickets mapped to code

| Ticket                                                                                                                       | Owner         | Status in this branch                                                                                                                                                                                                                    | Where                                                      |
| ---------------------------------------------------------------------------------------------------------------------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| [244983 FE: Global Navigation](https://aha-bt.visualstudio.com/SitecoreAI/_workitems/edit/244983/)                           | Miko          | **UI built** (desktop + mobile, a11y, motion). Rendering not started.                                                                                                                                                                    | `organisms/GlobalNavigation/GlobalNavigation.tsx`          |
| [245275 FE: Global Nav Mega Menu](https://aha-bt.visualstudio.com/SitecoreAI/_workitems/edit/245275/)                        | Miko          | **UI built**                                                                                                                                                                                                                             | `organisms/GlobalNavigation/GlobalNavigationMegaMenu.tsx`  |
| [245263 FE: Page Link List (Global Nav Links)](https://aha-bt.visualstudio.com/SitecoreAI/_workitems/edit/245263/)           | Miko          | **UI built**                                                                                                                                                                                                                             | `organisms/PageLinkList/` → `variant="GlobalNavLinks"`     |
| [245265 FE: Page Link List (Global Nav Icon Links)](https://aha-bt.visualstudio.com/SitecoreAI/_workitems/edit/245265/)      | Miko          | **UI built**                                                                                                                                                                                                                             | `organisms/PageLinkList/` → `variant="GlobalNavIconLinks"` |
| [245266 FE: Page Link List (Global Nav Ext Links)](https://aha-bt.visualstudio.com/SitecoreAI/_workitems/edit/245266/)       | Miko          | **UI built**                                                                                                                                                                                                                             | `organisms/PageLinkList/` → `variant="GlobalNavExtLinks"`  |
| [244987 FE: Domain Dropdown](https://aha-bt.visualstudio.com/SitecoreAI/_workitems/edit/244987/)                             | Miko          | **UI built**: the American Heart Sites dropdown, a standalone component for the Utility Navigation to place in its bar. The mobile nav drawer renders the same list of sites as one of its levels.                                       | `molecules/DomainDropdown/`                                |
| [245261 FE: Page Link List (Default)](https://aha-bt.visualstudio.com/SitecoreAI/_workitems/edit/245261/)                    | Miko          | **Footer scope.** Its design is the Global Footer Links, so it is built with the Global Footer (244993).                                                                                                                                 | —                                                          |
| [245267 FE: Page Link List (Global Footer Inline Links)](https://aha-bt.visualstudio.com/SitecoreAI/_workitems/edit/245267/) | Miko          | **Footer scope**, with the Global Footer (244993).                                                                                                                                                                                       | —                                                          |
| [245278 FE: Card](https://aha-bt.visualstudio.com/SitecoreAI/_workitems/edit/245278/)                                        | **Ace**       | **Overlap**: a Card (Default variant) was built because the mega menu needed it. Offer it to Ace as a starting point.                                                                                                                    | `molecules/Card/Card.tsx`                                  |
| [244989 FE: Language Switcher](https://aha-bt.visualstudio.com/SitecoreAI/_workitems/edit/244989/)                           | **Ace**       | **Mobile part built here.** On mobile it is not a dropdown: Figma lists the languages as a level of the nav drawer, so that view is built with the Global Navigation. The desktop dropdown in the utility bar is Ace's and is not built. | `organisms/GlobalNavigation/GlobalNavigationUtility.tsx`   |
| [244985 FE: Utility Navigation](https://aha-bt.visualstudio.com/SitecoreAI/_workitems/edit/244985/)                          | Ace           | **Not built.** The nav stories show a plain red bar where it goes, with nothing in it.                                                                                                                                                   | —                                                          |
| [244991 FE: Emergency Banner](https://aha-bt.visualstudio.com/SitecoreAI/_workitems/edit/244991/)                            | JC            | Not touched                                                                                                                                                                                                                              | —                                                          |
| All BE tickets (244984, 245276, 245268–245274, 245279, …)                                                                    | Karlo / Sands | **Not touched**                                                                                                                                                                                                                          | —                                                          |

---

## 2. Component reference

Paths are relative to `headapps/aha-sites/src/design-system/`. Every prop name follows the
content model's field names.

### Global Navigation (rendering) · 244983

`organisms/GlobalNavigation/GlobalNavigation.tsx`

| Prop        | Type                              | Content model source                                        |
| ----------- | --------------------------------- | ----------------------------------------------------------- |
| `label`     | `string`                          | Accessibility Fields: nav landmark name                     |
| `logo`      | `{ href; label; image? }`         | `Logo <Media>` → `image`; `label` from Accessibility Fields |
| `labels`    | `Partial<GlobalNavigationLabels>` | Dictionary + Accessibility Fields (below)                   |
| `topRight`  | `ReactNode`                       | Placeholder **`nav-top-right`** (Donate, Search)            |
| `utility`   | `ReactNode`                       | Utility Navigation items for the mobile drawer              |
| `children`  | `ReactNode`                       | The Global Nav Mega Menu child items                        |
| `isEditing` | `boolean`                         | Page Builder mode: in page flow, no overlay or focus trap   |

`labels`: `openMenu`, `closeMenu`, `backLabel` (Accessibility Fields); `menuText`, `closeText`,
`back`, `viewAll`, `language` (dictionary).

What it does:

- **Desktop:** floating bar, docks on scroll and floats back only at the very top (Transition C).
- **Mobile:** menu drawer, levels L1 → L2 → L3.
- **While open:** blur overlay, the page is `inert` and scroll-locked.
- **Keyboard:** Escape returns focus to the opener, and the sliding red indicator marks the open menu.

### Global Nav Mega Menu (UI component, child datasource item) · 245275

`organisms/GlobalNavigation/GlobalNavigationMegaMenu.tsx`

| Prop             | Type                   | Field                                                                      |
| ---------------- | ---------------------- | -------------------------------------------------------------------------- |
| `id`             | `string`               | item id                                                                    |
| `menuLinkTitle`  | `ReactNode`            | `Menu Link Title <SLT>`                                                    |
| `menuCta`        | `GlobalNavigationLink` | `Menu CTA <General Link>`: the desktop footer link and the mobile L2 title |
| `isRightAligned` | `boolean`              | `Right-aligned <Checkbox>`                                                 |
| `children`       | `ReactNode`            | the four column placeholders                                               |

### Column placeholder · part of 245275

`organisms/GlobalNavigation/GlobalNavigationColumn.tsx`, one per placeholder **`nav-col1` … `nav-col4`**.

It controls how any block placed in it behaves on mobile:

- each block slides in with its level;
- at L3 it hides everything except the open list;
- a Card turns landscape.

Because of this, Card and Page Link List need no navigation-specific code.

### Page Link List · 245263 / 245265 / 245266 / 245262

`organisms/PageLinkList/PageLinkList.tsx`. One standalone component, as in the content model;
`variant` picks how its Page Links are drawn, matching the rendering's Headless Variants.

| Prop              | Type                                                              | Field                                                                         |
| ----------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `variant`         | `'GlobalNavLinks' \| 'GlobalNavIconLinks' \| 'GlobalNavExtLinks'` | Headless Variant                                                              |
| `id`, `className` | `string`                                                          | the rendering's RenderingIdentifier and styles                                |
| `heading`         | `ReactNode`                                                       | `Heading <SLT>`, plain text                                                   |
| `pageLinks`       | `PageLink[]`                                                      | Page Link items: `{ id, title, description?, image?, link }`                  |
| `viewAllLink`     | `ActionTarget`                                                    | Global Nav Links only: where View All goes; its text is the dictionary phrase |

| Variant              | Where it goes     | Notes                                                                                                                                       |
| -------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `GlobalNavLinks`     | mega menu columns | Heading over its links. Without a heading, its links sit directly at mobile L2, which is how Figma's standalone level 2 links are authored. |
| `GlobalNavIconLinks` | mega menu columns | Uses each Page Link's `image` as its icon                                                                                                   |
| `GlobalNavExtLinks`  | mega menu columns | Bordered external links                                                                                                                     |

The footer variants live in `organisms/FooterPageLinkList/`. The Global Nav variants use the
Global Navigation's drill-down, so they are only rendered inside it. Storybook's Organisms / Page
Link List shows each one in an open mega menu.

### Domain Dropdown · 244987

`molecules/DomainDropdown/`. The American Heart Sites dropdown the Utility Navigation (242380)
places in its bar. Figma defines it for lg and xl only, so it is hidden below lg. Built on the
same Base UI popover as Link Dropdown: focus moves to the first site on open, Tab walks the sites
past the disclaimer, and picking a site, Escape, a click outside or the trigger closes it with
focus back on the trigger. Storybook: Molecules / Domain Dropdown, on a stand-in red bar.

| Prop              | Type                   | Authoring field (Figma callout)                                           |
| ----------------- | ---------------------- | ------------------------------------------------------------------------- |
| `label`           | `ReactNode`            | The trigger's text, American Heart Sites (1), from the Utility Navigation |
| `disclaimer`      | `ReactNode`            | Dropdown disclaimer (6), read as the panel's description                  |
| `items`           | `DomainDropdownItem[]` | Dropdown items (12): `{ id, title, description?, link }`                  |
| `id`, `className` | `string`               | the rendering's RenderingIdentifier and styles                            |

Each item's `title` (7) is its accessible name alone; the domain (8) and `description` (9) are
read as its description. The domain is the `link` URL's host. A `link` with a `modalId` opens the
Cross-Domain Overlay Modal (241000) instead, and shows no domain.

### Utility items in the mobile drawer · part of 244983

`organisms/GlobalNavigation/GlobalNavigationUtility.tsx`. On mobile, Figma puts these in the nav
drawer as levels of their own, not as the dropdowns of the desktop bar.

| Prop            | Type                            | Content model source                                                          |
| --------------- | ------------------------------- | ----------------------------------------------------------------------------- |
| `siteLinks`     | `{ label; disclaimer?; items }` | The Domain Dropdown's content, shown as a drawer level with its list of sites |
| `secondaryLink` | `GlobalNavigationLink`          | Utility Navigation `Secondary Link`: Learn CPR                                |
| `languages`     | `GlobalNavigationLanguage[]`    | The Language Switcher's languages: `{ id, label, href, lang, isCurrent? }`    |

The domain under each site (for example `professional.heart.org`) comes from the link's own URL,
so no extra field is needed.

### Card (Default variant) · Ace's 245278

`molecules/Card/Card.tsx`. Props: `title`, `description?`, `image`, `link`, `tint?`, `className?`.

- **Image:** a regular image with a gradient, as the ticket's note asks. `tint` stands in for
  Adaptive Color until that lands.
- **Shape:** the container can reshape it through `--card-aspect-ratio` and `--card-max-width`.

### Shared foundations (not tied to one ticket)

| What                      | File                                                       | Why                                                                                                                                                       |
| ------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BaseActionLink` atom     | `atoms/BaseActionLink/`                                    | Renders a General Link as an `<a>`, or as an `aria-haspopup` button when the link opens a modal. Used by Card, the nav and Page Link List.                |
| `BaseSkipLink` atom       | `atoms/BaseSkipLink/`, rendered first in `src/Layout.tsx`  | Skip to main content, from the Global Nav AC. Figma has no design for it, so it uses the primary button style, centred at the top. Worth a design review. |
| `FOCUS_RING`              | `lib/focus-ring.ts`                                        | Shared focus ring                                                                                                                                         |
| `readLengthToken`         | `lib/css-length.ts`                                        | Reads a rem spacing token in px, for code that positions things itself                                                                                    |
| Transition B and C tokens | `design-tokens/scripts/generate.mjs` + regenerated outputs | They were already in the Figma export; the generator now emits them                                                                                       |

### Focus rings

Figma's ring is a 2px gap, a 2px band of the surface colour, then 2px of focus red, all
**outside** the control. The band is what keeps the ring visible on the red utility bar.

- **Menu rows** (mega menu links, View All, the mobile rows): outside, as in Figma.
  Rows touch, so the focused row is drawn on top of its neighbours, the same way the existing
  Link Dropdown does it. A hovered neighbour can't cover the ring.
- **Controls flush against the card's edge** (the logo, the burger, the level 1 links in the bar,
  and the mega menu's full-width bottom link): the ring is drawn just **inside** the control.
  Outside, it would stick out of the floating bar or be cut off at the card's edge. Figma's links
  group clips at the bar's height in the same way.

### Tests

- Unit tests: 18 (Global Navigation 12, Page Link List 6).
- Stories with play tests: 25 (nav 12, Page Link List 6, Card 3, Action Link 3, Skip Link 1).
  All pass, including the axe accessibility checks.

---

## 3. Answers to questions on the tracker

- **245263: are the "Conditions" heading and "View all" a redundant redirect?** In the content model
  `Heading` is plain text (SLT), so only View All links; there's no redundancy. The open gap is that
  Page Link List has no field for **where View All goes**. BE needs to add a General Link, or the
  team needs to agree a rule.
- **245263: overflow-y for lists of more than 10 links.** On desktop the whole mega menu scrolls
  once it reaches the bottom of the viewport. There is no per-list cap yet.
- **244983: more than one right-aligned mega menu?** It works. Each right-aligned link moves to the
  end of the bar, and they sit together in authored order. Whether to allow it is a product call.

## 4. Still needed from BE (Karlo / Sands)

1. **Per-menu column placeholders.** Mega menus are child items, not renderings, so each one needs
   its own `nav-col1…4`. Suggested keys: `nav-col1-{n}`, with placeholder settings on
   `nav-col1-{*}`.
2. **A View All destination field** on Page Link List (Global Nav Links).
3. **Accessibility Fields subtemplate** on the Global Navigation template (nav, logo, burger,
   close, back labels).
4. **Dictionary items:** View All, Close, Back, Menu, Language.
5. **What goes in `nav-top-right`.** Presumably the Button rendering for Donate; the Search
   rendering is still undefined.
6. **How the mobile drawer gets the utility items.** On desktop, American Heart Sites, Learn CPR
   and the languages render in the Utility Navigation's bar. On mobile, the Global Navigation
   shows them in its drawer. Either the Global Navigation reads the Utility Navigation's
   datasource, or those renderings also render in a drawer placeholder. This needs agreeing with
   Ace as well.

## 5. Not done yet (FE)

- Sitecore renderings for Global Navigation, Page Link List variants and Card: blocked on items 1–2
  and 6 above.
- Modal opening (#241000), Donate checkout (#242382) and Search (#242383). Links set to open a
  modal currently send an `aha:open-modal` event for the modal to listen for.
- A design review of the skip link, which Figma does not cover.
