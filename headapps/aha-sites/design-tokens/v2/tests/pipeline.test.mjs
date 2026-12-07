import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { generate } from '../scripts/generate.mjs';
import { mergeExports } from '../scripts/merge.mjs';
import { validateSource } from '../scripts/validate.mjs';
import { COLLECTIONS } from '../token.config.mjs';
import { aliasOf, color, number, string, validSource, web } from './fixtures.mjs';

const codes = (problems) => problems.map((p) => p.code);

function writeExports(source) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tokens-v2-'));
  for (const [set, tree] of Object.entries(source)) {
    const [collection, mode] = set.split('/');
    fs.mkdirSync(path.join(dir, collection), { recursive: true });
    fs.writeFileSync(
      path.join(dir, collection, `${mode}.tokens.json`),
      JSON.stringify({ ...tree, $extensions: { 'com.figma.modeName': mode } })
    );
  }
  return dir;
}

test('merge combines every collection mode into one file keyed Collection/Mode', () => {
  const { merged, errors } = mergeExports(writeExports(validSource()));
  assert.deepEqual(errors, []);
  assert.deepEqual(merged.$metadata.collections, COLLECTIONS);
  assert.ok(merged['Spacing/md'].space);
  assert.equal(merged['Spacing/md'].$extensions, undefined);
});

test('merge names the missing download, a renamed file and an unknown collection', () => {
  const source = validSource();
  delete source['Typography/xl'];
  const dir = writeExports(source);
  fs.renameSync(path.join(dir, 'Grid/xl.tokens.json'), path.join(dir, 'Grid/xxl.tokens.json'));
  fs.mkdirSync(path.join(dir, 'Effects'));
  const { errors } = mergeExports(dir);
  assert.ok(errors.some((e) => e.includes('figma/Typography/xl.tokens.json is missing')));
  assert.ok(errors.some((e) => e.includes('unexpected mode "xxl"')));
  assert.ok(errors.some((e) => e.includes('figma/Effects/ is not a known collection')));
});

test('merge rejects a file whose content came from another mode', () => {
  const dir = writeExports(validSource());
  fs.copyFileSync(
    path.join(dir, 'Spacing/sm.tokens.json'),
    path.join(dir, 'Spacing/md.tokens.json')
  );
  const { errors } = mergeExports(dir);
  assert.ok(errors.some((e) => e.includes('exported from mode "sm", not "md"')));
});

test('the fixture is valid', () => {
  assert.deepEqual(validateSource(validSource()).errors, []);
});

test('an alias whose exported value no longer matches its target is a stale export', () => {
  const source = validSource();
  source['Primitives/Value'].color.neutral['900'].$value.hex = '#000000';
  const { errors } = validateSource(source);
  assert.deepEqual(codes(errors), ['STALE_EXPORT']);
  assert.match(errors[0].reason, /Re-export both "Color" and "Primitives"/);
});

test('broken references, unknown units and unknown fonts fail', () => {
  const source = validSource();
  source['Color/Light'].label.text.grey.$value = '{text.missing}';
  source['Shape/Value'].radius.md.$extensions = aliasOf('scale/999');
  source['Primitives/Value'].opacity = { 50: number(50) };
  source['Primitives/Value'].font.family.comic = string('Comic Sans');
  const found = codes(validateSource(source).errors);
  assert.deepEqual(found.toSorted(), [
    'MISSING_REFERENCE',
    'MISSING_REFERENCE',
    'UNIT_RULE',
    'UNKNOWN_FONT_FAMILY',
  ]);
});

test('modes of one collection must define the same variables', () => {
  const source = validSource();
  source['Spacing/lg'].space.inset.lg = number(24);
  assert.deepEqual(codes(validateSource(source).errors), ['MODE_SHAPE']);
});

test('two paths generating one CSS name fail', () => {
  const source = validSource();
  source['Color/Light']['text-primary'] = color('#ffffff');
  assert.deepEqual(codes(validateSource(source).errors), ['NAME_COLLISION']);
});

test('Figma hygiene problems are warnings for the design team, not errors', () => {
  const source = validSource();
  source['Color/Light'].text.secondary = color('#ffffff', 1, {
    $extensions: web('--color-text-primary'),
  });
  const { errors, warnings } = validateSource(source);
  assert.deepEqual(errors, []);
  assert.ok(codes(warnings).includes('DUPLICATE_CODE_SYNTAX'));
  assert.ok(codes(warnings).includes('CODE_SYNTAX_MISMATCH'));
  assert.ok(codes(warnings).includes('MISSING_CODE_SYNTAX'));
});

test('generation converts units and keeps aliases as var() only when units agree', () => {
  const { files } = generate(validSource());
  const css = files['src/design-system/tokens/v2/generated/tokens.css'];
  assert.match(css, /--ahav2-scale-16: 1rem;/);
  assert.match(css, /--ahav2-font-line-height-160: 1\.6;/);
  assert.match(css, /--ahav2-color-black-alpha-10: rgb\(0 0 0 \/ 0\.1\);/);
  assert.match(css, /--color-ahav2-text-primary: var\(--ahav2-color-neutral-900\);/);
  assert.match(css, /--color-ahav2-label-text-grey: var\(--color-ahav2-text-primary\);/);
  assert.match(css, /--radius-ahav2-md: var\(--ahav2-scale-16\);/);
  // The stroke is px, the scale it aliases is rem: write the px literal instead of the link.
  assert.match(css, /--ahav2-stroke-sm: 1px;/);
  assert.match(css, /--font-ahav2-lub-dub: var\(--font-lub-dub, Arial, Helvetica, sans-serif\);/);
});

test('larger breakpoints restate only what changed from the one below', () => {
  const css = generate(validSource()).files['src/design-system/tokens/v2/generated/tokens.css'];
  const block = (px) =>
    css.match(new RegExp(`@media \\(min-width: ${px}px\\) \\{[\\s\\S]*?\\n\\}`))?.[0] ?? '';
  assert.match(css, /--spacing-ahav2-inset-md: var\(--ahav2-scale-16\);/);
  assert.match(block(480), /--spacing-ahav2-inset-md: var\(--ahav2-scale-20\);/);
  assert.match(block(480), /--ahav2-grid-columns: 8;/);
  assert.doesNotMatch(block(1024), /inset-md/);
  assert.match(block(1024), /--ahav2-grid-columns: 12;/);
  assert.equal(block(1600), '');
});

test('a text-style variant inherits what it does not set from its parent', () => {
  const { styles } = generate(validSource());
  const bold = styles.find((s) => s.utility === 'text-ahav2-body-md-bold');
  assert.deepEqual(bold.properties, {
    'font-family': '--ahav2-type-body-md-font-family',
    'font-size': '--ahav2-type-body-md-font-size',
    'line-height': '--ahav2-type-body-md-line-height',
    'font-weight': '--ahav2-type-body-md-bold-font-weight',
    'font-style': '--ahav2-type-body-md-bold-font-style',
  });
});

test('Tailwind turns the output into utilities and drops variables nothing uses', async () => {
  const { compile } = createRequire(import.meta.url)('tailwindcss');
  const css = generate(validSource()).files['src/design-system/tokens/v2/generated/tokens.css'];
  const compiler = await compile(`@tailwind utilities;\n${css}`, {});
  const out = compiler.build(['bg-ahav2-text-primary', 'rounded-ahav2-md', 'text-ahav2-body-md']);
  assert.match(
    out,
    /\.bg-ahav2-text-primary \{\s*background-color: var\(--color-ahav2-text-primary\);/
  );
  assert.match(out, /\.rounded-ahav2-md \{\s*border-radius: var\(--radius-ahav2-md\);/);
  assert.match(
    out,
    /\.text-ahav2-body-md \{[^}]*font-size: var\(--ahav2-type-body-md-font-size\);/
  );
  assert.match(out, /--ahav2-color-neutral-900: #1d1b16;/);
  assert.doesNotMatch(out, /--ahav2-color-black-alpha-10:/);
  assert.doesNotMatch(out, /--color-ahav2-label-text-grey:/);
});

test('generation refuses an invalid export', () => {
  const source = validSource();
  source['Typography/md'].type.body.md['font-size'].$value = '16px';
  const result = generate(source);
  assert.deepEqual(codes(result.errors), ['INVALID_NUMBER']);
  assert.equal(result.files, undefined);
});

test('the runtime output keeps every breakpoint value of a responsive token', () => {
  const source = validSource();
  source['Grid/xl'].grid.columns = number(16);
  const { tokens } = generate(source);
  const columns = tokens.find((t) => t.name === '--ahav2-grid-columns');
  assert.deepEqual(columns.values, { sm: '4', md: '8', lg: '12', xl: '16' });
});

test('string tokens are emitted verbatim', () => {
  const source = validSource();
  source['Primitives/Value'].ratio = { '16-9': string('16 / 9') };
  const css = generate(source).files['src/design-system/tokens/v2/generated/tokens.css'];
  assert.match(css, /--aspect-ahav2-16-9: 16 \/ 9;/);
});
