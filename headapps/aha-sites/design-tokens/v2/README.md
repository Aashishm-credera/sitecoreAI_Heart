# Design Tokens v2

The token set from the **AHA — Dev Handoff** Figma file (#240763). It runs **in parallel** with
the legacy pipeline in [`../README.md`](../README.md): it reads none of the legacy inputs and
writes none of the legacy outputs, so `--aha-*` keeps working unchanged while components move
over (separate stories).

```
figma/<Collection>/<mode>.tokens.json  →  merge  →  tokens.json  →  validate  →  generate
```

## Updating the tokens

1. **Designer:** in Figma, open the variables panel and export **every** collection: Primitives,
   Color, Shape, Spacing, Typography, Grid. Each export is a zip named after the collection.
   Export all six in one sitting: the merge checks that aliases still match their targets, and a
   collection exported before a change to another one fails as `STALE_EXPORT`.
2. **Developer:** unzip each into its folder, replacing what is there:

   ```bash
   for c in Primitives Color Shape Spacing Typography Grid; do
     unzip -o ~/Downloads/$c.zip -d design-tokens/v2/figma/$c
   done
   npm run tokens:v2:build
   ```

3. Read `reports/changes.md` (what changed since the last pin) and `reports/issues.md` (Figma
   problems for design).
4. Run `npm run tokens:v2:baseline` to lock the update in. It pins the new baseline and adds a
   dated entry to `CHANGELOG.md`.
5. Commit `figma/`, `tokens.json`, `generated/`, `reports/`, `CHANGELOG.md` and
   `src/design-system/tokens/v2/generated/` together. CI's `npm run tokens:check` runs
   `tokens:v2:check`, which fails if any committed output differs from what the exports produce.

Do not edit anything under `figma/` by hand. Those files are Figma's output byte for byte; if a
value is wrong, fix it in Figma and export again.

| Script               | What it does                                                        |
| -------------------- | ------------------------------------------------------------------- |
| `tokens:v2:build`    | merge the exports, validate, write every output                     |
| `tokens:v2:baseline` | build, then pin it as the baseline and write a `CHANGELOG.md` entry |
| `tokens:v2:validate` | check `tokens.json` matches the exports, then validate; writes none |
| `tokens:v2:test`     | unit tests                                                          |
| `tokens:v2:check`    | tests + validate + drift check of every output (CI)                 |

## Change report and changelog

Every build writes `reports/changes.md` (and `.json`): the variables added, removed and changed
since the pinned baseline (`generated/baseline.json`). A responsive token is compared at every
breakpoint, so a change that only lands at `md` still shows up. A removed variable is marked
breaking; if any component still uses it, the CSS contract test fails as well.

`npm run tokens:v2:baseline` locks an update in. It pins the current set as the new baseline and
writes a dated entry, newest first, to `CHANGELOG.md`. A pin with no changes writes no entry.
Neither file is edited by hand.

## What the merge and validation catch

Figma's native export is one file per collection per mode. Values arrive already resolved;
cross-collection aliases also name their target (`com.figma.aliasData`), and same-collection
aliases arrive as `{text.inverse}` references. The merge stitches the files into `tokens.json`
keyed `Collection/Mode`, the same shape as the legacy export, so there is one file to review.

Errors (the build stops): a missing collection or mode, a file unzipped into the wrong folder,
broken references, an alias whose exported value no longer matches its target (stale export),
modes of one collection defining different variables, a number with no unit rule, a font family
with no next/font mapping, and two variables generating the same CSS name.

Warnings (`reports/issues.md`, for the design team): missing, duplicate or path-divergent Web
code syntax, uppercase path segments, and variables scoped to "all".

## Names

Names come from the **variable path**, prefixed with `PREFIX` (`ahav2`) from
[`token.config.mjs`](token.config.mjs). They do not come from Figma's Web code syntax, which is
not unique in this file. Semantic tokens get a Tailwind namespace so they become utilities;
primitives do not, so the utility you reach for is always the semantic one.

| Figma                                 | CSS variable                               | Tailwind                                      |
| ------------------------------------- | ------------------------------------------ | --------------------------------------------- |
| Color `text/primary`                  | `--color-ahav2-text-primary`               | `text-ahav2-text-primary`, `bg-…`, `border-…` |
| Spacing `space/inset/md`              | `--spacing-ahav2-inset-md`                 | `p-ahav2-inset-md`, `gap-…`, `m-…`            |
| Shape `radius/md`                     | `--radius-ahav2-md`                        | `rounded-ahav2-md`                            |
| Primitives `ratio/16-9`               | `--aspect-ahav2-16-9`                      | `aspect-ahav2-16-9`                           |
| Typography `type/body/md`             | `--ahav2-type-body-md-*`                   | `text-ahav2-body-md`                          |
| Typography `type/body/md/bold`        | inherits size and line height              | `text-ahav2-body-md-bold`                     |
| Primitives `color/red/600`            | `--ahav2-color-red-600`                    | none, use a semantic token                    |
| Shape `stroke/sm`, Grid `grid/margin` | `--ahav2-stroke-sm`, `--ahav2-grid-margin` | `border-(length:--ahav2-stroke-sm)`           |

## Units and breakpoints

Figma numbers have no unit, so every number matches one rule in `UNIT_RULES`: font sizes,
spacing, radius and grid spacing become rem; strokes and blur stay px; line heights (Figma
percentages) become unitless ratios. Aliases stay live `var()` links unless the two ends use
different units.

Spacing, Typography and Grid have `sm/md/lg/xl` modes. `sm` is the base; each larger breakpoint
(480 / 1024 / 1600px, shared with the legacy pipeline) restates only the variables that change.

## Performance

Every variable is declared inside `@theme`, so Tailwind only puts a variable into the built CSS
when something uses it: a utility, another used variable, an `@utility`, or a `var(--…)` in
source. Declaring all 300+ costs nothing; the only CSS that always ships is the breakpoint
overrides (about 2.4 KB before compression). Text styles are `@utility` rules, which also only
ship when used.

## Not covered yet

- **Effect styles** (shadows, focus ring, blur) and **text styles** are Figma styles, not
  variables, so the variables export does not include them. Text styles are rebuilt here from
  the Typography variables; effects need their own source.
- `generated/tokens.ts` holds resolved values for Storybook pages and runtime use; nothing
  imports it yet.
