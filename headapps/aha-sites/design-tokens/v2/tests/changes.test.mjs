import assert from 'node:assert/strict';
import test from 'node:test';

import {
  CHANGELOG_HEADER,
  diffTokens,
  prependChangelogEntry,
  renderChangelogEntry,
  renderChanges,
} from '../scripts/changes.mjs';
import { generate } from '../scripts/generate.mjs';
import { validSource } from './fixtures.mjs';

const token = (name, value, extra = {}) => ({ name, collection: 'Color', value, ...extra });
const responsive = (name, sm, md) => ({
  name,
  collection: 'Spacing',
  value: sm,
  values: { sm, md, lg: md, xl: md },
});

test('the diff sorts tokens into added, removed, changed and unchanged', () => {
  const diff = diffTokens(
    [token('--a', '#000000'), token('--b', '#111111'), token('--c', '#222222')],
    [token('--a', '#000000'), token('--b', '#999999'), token('--d', '#333333')]
  );
  assert.deepEqual(
    diff.added.map((t) => t.name),
    ['--d']
  );
  assert.deepEqual(
    diff.removed.map((t) => t.name),
    ['--c']
  );
  assert.deepEqual(diff.modified, [
    { name: '--b', collection: 'Color', before: '#111111', after: '#999999' },
  ]);
  assert.equal(diff.unchanged, 1);
});

test('a responsive token that changes only at a larger breakpoint counts as changed', () => {
  const diff = diffTokens(
    [responsive('--gap', '1rem', '1.25rem')],
    [responsive('--gap', '1rem', '1.5rem')]
  );
  assert.deepEqual(diff.modified, [
    {
      name: '--gap',
      collection: 'Spacing',
      before: 'sm 1rem · md 1.25rem · lg 1.25rem · xl 1.25rem',
      after: 'sm 1rem · md 1.5rem · lg 1.5rem · xl 1.5rem',
    },
  ]);
});

test('without a baseline the report says how to pin one', () => {
  const report = renderChanges(diffTokens([], [token('--a', '#000')]), {
    baseline: null,
    baselineCount: 0,
    currentCount: 1,
  });
  assert.match(report, /No baseline pinned yet/);
  assert.match(report, /npm run tokens:v2:baseline/);
});

test('the report flags removals as breaking and numbers the follow-up steps', () => {
  const baseline = [token('--a', '#000'), token('--b', '#111')];
  const current = [token('--a', '#fff')];
  const report = renderChanges(diffTokens(baseline, current), {
    baseline,
    baselineCount: 2,
    currentCount: 1,
  });
  assert.match(report, /## Removed \(breaking\)\n\n[\s\S]*- `--b` \*\(Color\)\* = `#111`/);
  assert.match(report, /## Changed value\n\n- `--a` \*\(Color\)\*: `#000` → `#fff`/);
  assert.match(
    report,
    /1\. Find a replacement[\s\S]*2\. Spot-check[\s\S]*3\. Run `npm run tokens:v2:baseline`/
  );
});

test('an unchanged build says so', () => {
  const tokens = [token('--a', '#000')];
  const report = renderChanges(diffTokens(tokens, tokens), {
    baseline: tokens,
    baselineCount: 1,
    currentCount: 1,
  });
  assert.match(report, /Nothing changed since the baseline\./);
  assert.doesNotMatch(report, /## Added|## Removed|## Changed/);
});

test('the first changelog entry summarizes instead of listing every token', () => {
  const entry = renderChangelogEntry(diffTokens([], [token('--a', '#000')]), {
    date: '2026-11-23',
    isInitial: true,
    currentCount: 321,
  });
  assert.match(entry, /^## 2026-11-23, first baseline\n\nFirst pinned set: 321 variables\./);
  assert.doesNotMatch(entry, /--a/);
});

test('later changelog entries list the changes and mark removals as breaking', () => {
  const entry = renderChangelogEntry(
    diffTokens([token('--a', '#000'), token('--b', '#111')], [token('--a', '#fff')]),
    { date: '2026-12-01', isInitial: false, currentCount: 1 }
  );
  assert.match(entry, /0 added, 1 removed, 1 changed\. \*\*Breaking\.\*\*/);
  assert.match(entry, /\*\*Removed:\*\*\n\n- `--b`/);
  assert.match(entry, /\*\*Changed:\*\*\n\n- `--a` \*\(Color\)\*: `#000` → `#fff`/);
});

test('new changelog entries go on top, under a single header', () => {
  const first = prependChangelogEntry('', '## 2026-11-23, first baseline\n\nFirst.\n');
  const second = prependChangelogEntry(first, '## 2026-12-01\n\nSecond.\n');
  assert.equal(second.split(CHANGELOG_HEADER).length, 2);
  assert.ok(second.indexOf('## 2026-12-01') < second.indexOf('## 2026-11-23'));
});

test('generation writes the change report against the baseline it is given', () => {
  const first = generate(validSource());
  assert.match(first.files['design-tokens/v2/reports/changes.md'], /No baseline pinned yet/);

  const pinned = generate(validSource(), { baseline: first.tokens });
  assert.match(pinned.files['design-tokens/v2/reports/changes.md'], /Nothing changed/);

  const source = validSource();
  source['Grid/md'].grid.columns.$value = 6;
  const changed = generate(source, { baseline: first.tokens });
  assert.deepEqual(
    changed.diff.modified.map((t) => t.name),
    ['--ahav2-grid-columns']
  );
  assert.equal(
    JSON.parse(changed.files['design-tokens/v2/reports/changes.json']).modified.length,
    1
  );
});
