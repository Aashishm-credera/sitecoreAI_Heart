# Emergency Banner implementation report

**NOT READY – OUTSTANDING ITEMS REMAIN.** The frontend component and authoring contract are implemented. Reviewed visual baselines, 95% coverage, production build, and actual consuming application integration remain outstanding. Live Chrome interaction and axe checks now pass.

## Design and requirements

Inspected parent feature [242381](https://dev.azure.com/aha-bt/SitecoreAI/_workitems/edit/242381), including its visual, functional, accessibility, and authoring AC, in Chrome. Its frontend child is 244991. Inspected [Figma Emergency Banner](https://www.figma.com/design/DYhenSpnamlWoqLmszNKE3/?node-id=21410-77819) and [ticket 244991](https://dev.azure.com/aha-bt/SitecoreAI/_workitems/edit/244991). Only the Warning presentation is supported. Ticket transitions A and B are implemented per the user's explicit clarification: hover uses the existing 90ms control transition; dismissal uses 250ms cubic-bezier(0.22,0.72,0.22,1), with reduced-motion support.

The UI remains blue with inverse text, decorative registered icons, a centered desktop message, and an optional dismiss control. Mobile hides the trailing chevron and dismiss copy. All text wraps. No CSS file, backend file, new dependency, token change, or shared component change was introduced.

Figma's compact 42px mobile frame conflicts with its annotated 44px close target. Its 34px tablet frame also conflicts with the target plus padding. The component grows to retain usable targets and full text. The visible Emergency Link / Primary Focused variant (33462:28978) assigns `--aha-border-focus` (#cf222b), a light separator and a 2px transparent offset. Both controls now use this ring. The previous white inset override came from a conflicting local component description and has been removed. Figma green represents the offset; no green is rendered. Overflow is clipped only during exit so normal focus rings remain visible. The shared export lacks the inspected blue surface/hover tokens and transition B, so local Tailwind utilities use exact inspected fallback values. These differences need design review; live Chrome screenshots were inspected at the existing four viewport presets, but pixel-perfect fidelity has not been established through reviewed visual baselines.

## Architecture and reuse

`EmergencyBanner` is a client presentation component; props live in a sidecar. It reuses BaseButton `Button` for navigation, `ButtonAction` for modal/dismiss actions, `AhaIcon`, the icon registry, `isSafeButtonHref`, and `cn`. The link wrapper delegates Space activation without changing BaseButton. The session helper shares dismissal through sessionStorage and an event subscription; denied storage falls back to memory. No raw HTML or remote SVG is rendered.

`enabled`, `message`, `icon`, and the discriminated `action` are required. False enablement, null/blank text, missing/unregistered icons, or missing/unsafe link destinations omit the banner. Link mode opens a secure new tab and preserves fragments; modal mode requires a client callback and announces a dialog. `dismissible` removes the control when false. `dismissText` comes from the global dictionary and falls back to `Dismiss`; its accessible name includes the visible copy. `regionLabel` supports a localized landmark name; distinct Gallery labels avoid duplicate landmark names without changing the UI.

The authoring model is documented in Storybook Backend Rendering. The consuming adapter must resolve the real site setting, approved Media Library SVG identity, General Link, fixed Accessibility Fields shared selection, and dictionary entry. It must enforce media-folder provenance, preserve SDK editing metadata, and bind the existing overlay. No template IDs, folder paths, field IDs, or dictionary keys are invented. Registered icon membership cannot establish CMS media-folder provenance by itself. Callbacks must be bound in a client adapter, not serialized through an RSC boundary.

## Acceptance criteria traceability

| Ticket requirement                                                  | Implementation / props                                                        | Storybook and checks                                           | Status                                                                      |
| ------------------------------------------------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------- |
| All user-facing heart.org pages; exclude technical/hosted resources | `enabled`; mount above utility navigation in consuming layout                 | Backend Rendering documents placement                          | Frontend toggle tested; layout integration pending                          |
| Design tokens and default/hover/focus states                        | Existing token utilities, inspected local fallbacks, shared red focus outline | Gallery; Chromatic viewports configured                        | Chrome focus/axe checks pass; reviewed visual baselines pending             |
| Hover transition A                                                  | Shared BaseButton control timing                                              | Gallery                                                        | Implemented; shared timing reused; manual hover comparison pending          |
| Ordinary flow, non-sticky, above utility navigation                 | No sticky/fixed positioning                                                   | Docs / Backend Rendering                                       | Placement integration pending                                               |
| Wrap full text                                                      | Wrapping utilities and minimum-width constraints                              | Gallery long-content overflow assertion; server long-text test | Unit and Gallery overflow checks pass; four presets inspected               |
| Optional dismissal, transition B upward                             | `dismissible`, inert exiting state, grid collapse and translation             | Gallery, Playground dismissal assertions                       | Server omission and Playground dismissal checks pass                        |
| New-tab link or Cross-Domain Overlay Modal                          | Strict `action` union; secure link; callback                                  | Gallery link/modal activation assertions; server/type tests    | Link markup verified; production overlay integration pending                |
| Session dismissal across navigation                                 | Session helper and shared subscription                                        | Session unit tests; Playground remount assertions              | Helper and Playground remount checks pass                                   |
| Enter/Space and focus                                               | Native button behavior; delegated link Space; red token focus                 | Gallery keyboard/tab assertions                                | Gallery keyboard and computed focus assertions pass; native focus inspected |
| Visible text in accessible name; decorative icons                   | BaseButton labels; dictionary fallback; hidden icons                          | Server semantics tests; Gallery assertions                     | Markup and axe pass; screen-reader review pending                           |
| Modal aria-haspopup=dialog                                          | Typed shared accessibility mapping; dialog default                            | Server and type tests; Gallery assertion                       | Markup verified; real shared-field mapping pending                          |

## Files

All paths below are relative to `/Users/JC.Santarita/Desktop/AHA/heart-scai/headapps/aha-sites/src/design-system/organisms/EmergencyBanner/`. No configuration files were changed.

| File                                       | Purpose                                                                                        |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| `EmergencyBanner.tsx`                      | Component, responsive Tailwind UI and interactions                                             |
| `emergency-banner.props.ts`                | Strict public authoring/presentation contract                                                  |
| `emergency-banner-session.ts`              | Session dismissal helper                                                                       |
| `index.ts`                                 | Public exports                                                                                 |
| `stories/EmergencyBanner.stories.tsx`      | Exactly four stories, Controls, interaction assertions, existing Chromatic viewport parameters |
| `stories/EmergencyBannerDocumentation.tsx` | Docs and Backend Rendering                                                                     |
| `tests/EmergencyBanner.test.tsx`           | Rendering, required fields, dictionary labels, URL security and content tests                  |
| `tests/emergency-banner-contract.test.ts`  | Compile-time contract checks                                                                   |
| `tests/emergency-banner-session.test.ts`   | Session and denied-storage tests                                                               |
| `README.md`                                | This report and AC traceability                                                                |

## Storybook

From `headapps/aha-sites`, run `npm run storybook:dev` using the repository's existing token output, or `npm run storybook` to regenerate tokens first. Navigate to **Organisms / Emergency Banner**. Docs explains usage; Backend Rendering maps the supplied authoring model; Gallery covers supported configurations; Playground edits the real component and demonstrates session dismissal. No additional stories or autogenerated Docs entry are registered.

The existing Chromatic addon is reused with 390, 768, 1280 and 1600px viewport parameters. Capture and review baselines in the existing project's visual workflow in the existing visual review workflow. No baselines have been captured or automatically approved. Also manually check 320/360px wrapping, red focus, reduced motion, forced colors, zoom, and screen-reader behavior.

## Validation results

| Check                                           | Result                                                                                                                                                                                             |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript (`tsc --noEmit --incremental false`) | PASS                                                                                                                                                                                               |
| Targeted ESLint, zero warnings                  | PASS                                                                                                                                                                                               |
| Prettier on new module                          | PASS                                                                                                                                                                                               |
| Targeted unit tests                             | PASS: 27 tests in 3 files                                                                                                                                                                          |
| Full application unit suite (earlier run)       | FAIL: 2182 passed, 14 failed in existing icon, CalloutBox, and pagecontent-table modules; baseline not independently established                                                                   |
| Storybook interaction / browser integration     | PASS in live Chrome: Gallery 22 interactions; Playground reaches PASS after message update, keyboard dismissal, session remount and reset. CLI runner remains blocked by sandbox bind restrictions |
| Visual regression / manual keyboard / axe       | Chrome focus inspected at mobile/tablet; four existing viewport presets inspected. Gallery and Playground axe: 0 violations, 17 passes. Reviewed visual baselines pending                          |
| Statement coverage                              | 70.73% (29/41); below required 95%                                                                                                                                                                 |
| Branch coverage                                 | 76.92% (40/52); below required 95%                                                                                                                                                                 |
| Function coverage                               | 60% (6/10); below required 95%                                                                                                                                                                     |
| Line coverage                                   | 78.37% (29/37); below required 95%                                                                                                                                                                 |
| Static accessibility semantics                  | PASS in server tests; no WCAG conformance claim                                                                                                                                                    |
| URL / escaped text security tests               | PASS                                                                                                                                                                                               |
| Dependency audit (earlier attempt)              | BLOCKED: registry.npmjs.org DNS resolution failed                                                                                                                                                  |
| Storybook production build                      | PASS; built index confirms exactly four requested entries; existing bundler warnings remain                                                                                                        |
| Application production build (earlier attempt)  | BLOCKED during Sitecore build fetch: ENOTFOUND edge-platform.sitecorecloud.io                                                                                                                      |

Coverage includes the component and session helper, without excluding meaningful runtime code or lowering thresholds. Session helper is fully covered. Component dismissal handlers, timer completion/cleanup, keyboard activation, and client-only state paths remain uncovered by the node/server tests. Storybook interactions pass in live Chrome, but their execution is not included in this node-only coverage report. The component currently has uncovered executable lines 52 and 68–79. Coverage command correctly fails the required 95% thresholds.

To retry browser checks after the execution environment is restored:

```sh
npm exec -- vitest run --project storybook src/design-system/organisms/EmergencyBanner
```

Production readiness additionally requires real CMS/global-layout/modal integration, reviewed visual baselines, screen-reader/forced-colors review, all four coverage metrics at 95%, and successful production build/security audit. The frontend-only scope deliberately leaves actual backend integration to its owner.

## Follow-up Chrome inspection

Read parent feature 242381 in Chrome and verified it links FE child 244991 and BE child 244992. The supplied authoring model matches the parent AC. Viewed the Figma Emergency Banner page in Chrome and retrieved the current banner, explicit Focused variant 33462:28978, and Hover variant 33462:28986 through Figma MCP. The explicit variant assigns a red border-focus ring, light surface-default-primary separator, and a transparent offset (green is an annotated Figma placeholder). Its styling conflicts with the older local family's inverse-focus description; the visible variant and the user's correction determine this implementation.

After the user restarted Storybook, verified the live Gallery using the existing toolbar presets mobile (390), md (768), lg (1280), and xl (1600). Native Chrome screenshots show the red/light focus ring on mobile and tablet primary controls and mobile dismissal. Gallery passes all 22 interaction assertions, including red outline color, 2px width, 4px offset, Enter/Space and tab navigation. Axe initially found a moderate duplicate-landmark-name violation; distinct localized landmark labels now resolve it. Gallery and Playground both report zero violations and 17 passes.

Playground's original useArgs message update interrupted its running story test. The demo now uses local React state, while Storybook Controls continue to supply component props. The test waits for the updated message, dismisses with Space, checks session persistence across remounts, clears dismissal, and restores the usable playground with its demo controls. Its final interaction status is PASS. TypeScript, targeted ESLint, formatting and all 27 unit tests pass. This does not establish automated screenshot parity or screen-reader conformance.

The banner surface and the inner focus ring use the v2 token `--color-ahav2-surface-brand-secondary` (#096084, `bg-ahav2-surface-brand-secondary`) from the Dev Handoff Figma file (#240763). The legacy brand-2 semantic tokens resolve to purple (#47346f / #3a295e), so they were never a substitute. The hover blue #0d4f6c has no token in either set and stays a literal value. Full visual parity is not claimed.

Chrome navigation to a focused node was not executed because automatic approval review returned a missing-service 404 for codex-auto-review. Read-only Figma MCP supplied its specifications. This was a review-service failure, not a determination that navigation was unsafe.
