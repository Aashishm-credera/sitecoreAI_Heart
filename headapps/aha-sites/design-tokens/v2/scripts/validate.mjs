import fs from 'node:fs';

import { COLLECTIONS, FONT_FAMILIES, SUPPORTED_TYPES } from '../token.config.mjs';
import {
  cssName,
  expectedCodeSyntax,
  indexRecords,
  isFontFamily,
  loadRecords,
  setName,
  unitRulesFor,
} from './model.mjs';

const HEX_RE = /^#[0-9a-f]{6}$/i;
const CODE_SYNTAX_RE = /^var\((--[a-zA-Z_][a-zA-Z0-9_-]*)\)$/;

const problem = (code, record, reason, extra = {}) => ({
  code,
  set: record?.set,
  path: record?.path,
  reason,
  ...extra,
});

function validateValue(record) {
  const { type, value, path } = record;
  if (!SUPPORTED_TYPES.has(type)) {
    return problem(
      'UNSUPPORTED_TYPE',
      record,
      `$type "${type}" is not one of ${[...SUPPORTED_TYPES].join(', ')}.`
    );
  }
  if (record.reference) return null;
  if (type === 'color') {
    const ok =
      value &&
      typeof value === 'object' &&
      HEX_RE.test(value.hex ?? '') &&
      (value.alpha === undefined || (value.alpha >= 0 && value.alpha <= 1));
    return ok
      ? null
      : problem(
          'INVALID_COLOR',
          record,
          `Expected { hex: "#rrggbb", alpha: 0..1 }, got ${JSON.stringify(value)}.`
        );
  }
  if (type === 'number') {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      return problem(
        'INVALID_NUMBER',
        record,
        `Expected a finite number, got ${JSON.stringify(value)}.`
      );
    }
    const rules = unitRulesFor(path);
    if (rules.length !== 1) {
      return problem(
        'UNIT_RULE',
        record,
        rules.length
          ? `Matches ${rules.length} UNIT_RULES (${rules.map((r) => r.path).join(', ')}); make them exclusive.`
          : 'No UNIT_RULES entry says what unit this number is in. Add one to design-tokens/v2/token.config.mjs.'
      );
    }
    return null;
  }
  if (typeof value !== 'string') {
    return problem('INVALID_STRING', record, `Expected a string, got ${JSON.stringify(value)}.`);
  }
  if (isFontFamily(path) && !(value in FONT_FAMILIES)) {
    return problem(
      'UNKNOWN_FONT_FAMILY',
      record,
      `"${value}" has no FONT_FAMILIES entry. Load it with next/font, then map it in design-tokens/v2/token.config.mjs.`
    );
  }
  return null;
}

const sameValue = (a, b) =>
  a.type === 'color' && b.type === 'color'
    ? a.value?.hex?.toLowerCase() === b.value?.hex?.toLowerCase() &&
      Math.abs((a.value?.alpha ?? 1) - (b.value?.alpha ?? 1)) < 1e-6
    : a.value === b.value;

function validateReferences(record, index) {
  if (!record.reference && !record.alias) return null;
  const target = index.target(record);
  const pointer = record.reference
    ? `{${record.reference.split('/').join('.')}}`
    : `${record.alias.collection}/${record.alias.path}`;
  if (!target) {
    return problem(
      'MISSING_REFERENCE',
      record,
      `Points at ${pointer}, which is not in the merged export.`
    );
  }
  if (target.type !== record.type) {
    return problem(
      'REFERENCE_TYPE',
      record,
      `Points at ${pointer}, a ${target.type}, from a ${record.type}.`
    );
  }
  // Figma writes an alias's resolved value next to it. If the target now holds something else,
  // the collections were exported at different times and the older one is stale.
  if (record.alias && !target.reference && !sameValue(record, target)) {
    return problem(
      'STALE_EXPORT',
      record,
      `Exported as ${JSON.stringify(record.value)}, but ${pointer} is now ${JSON.stringify(target.value)}. Re-export both "${record.collection}" and "${target.collection}" from Figma.`
    );
  }
  return null;
}

function validateCycles(records, index, errors) {
  for (const record of records) {
    const seen = new Set([record]);
    let current = record;
    while (current?.reference) {
      current = index.target(current);
      if (current && seen.has(current)) {
        errors.push(
          problem('REFERENCE_CYCLE', record, 'Its reference chain loops back on itself.')
        );
        break;
      }
      seen.add(current);
    }
  }
}

function validateModeShapes(records, errors) {
  for (const [collection, modes] of Object.entries(COLLECTIONS)) {
    if (modes.length < 2) continue;
    const shapes = modes.map(
      (mode) =>
        new Map(
          records
            .filter((r) => r.collection === collection && r.mode === mode)
            .map((r) => [r.path, r.type])
        )
    );
    const allPaths = new Set(shapes.flatMap((shape) => [...shape.keys()]));
    for (const path of allPaths) {
      const types = shapes.map((shape) => shape.get(path));
      const missing = modes.filter((_, i) => types[i] === undefined);
      if (missing.length) {
        errors.push(
          problem(
            'MODE_SHAPE',
            { set: collection, path },
            `Missing from mode(s) ${missing.join(', ')}. Every mode must define the same variables.`
          )
        );
      } else if (new Set(types).size > 1) {
        errors.push(
          problem(
            'MODE_SHAPE',
            { set: collection, path },
            `$type differs between modes (${modes.map((m, i) => `${m}: ${types[i]}`).join(', ')}).`
          )
        );
      }
    }
  }
}

function validateNames(records, errors) {
  const owners = new Map();
  for (const record of records) {
    const name = cssName(record.collection, record.path);
    const key = `${record.collection}::${record.path}`;
    const owner = owners.get(name);
    if (owner && owner !== key) {
      errors.push(
        problem(
          'NAME_COLLISION',
          record,
          `Generates ${name}, already generated by ${owner.replace('::', '/')}.`
        )
      );
    } else {
      owners.set(name, key);
    }
  }
}

/** Figma-side hygiene that does not block generation but makes Dev Mode disagree with code. */
function collectWarnings(records) {
  const warnings = [];
  const firstMode = records.filter((r) => r.mode === COLLECTIONS[r.collection][0]);
  const byCodeSyntax = new Map();
  for (const record of firstMode) {
    if (/[A-Z]/.test(record.path)) {
      warnings.push(
        problem(
          'PATH_CASE',
          record,
          'Path has uppercase letters; every other variable is lowercase kebab-case.'
        )
      );
    }
    if (record.scopes.includes('ALL_SCOPES')) {
      warnings.push(
        problem(
          'ALL_SCOPES',
          record,
          'Scoped to "all", so it appears in every property picker in Figma.'
        )
      );
    }
    const match = record.web?.match(CODE_SYNTAX_RE);
    if (!record.web) {
      warnings.push(
        problem(
          'MISSING_CODE_SYNTAX',
          record,
          'No Web code syntax; Dev Mode shows no variable name.',
          { expected: expectedCodeSyntax(record.collection, record.path) }
        )
      );
      continue;
    }
    if (!match) {
      warnings.push(
        problem(
          'INVALID_CODE_SYNTAX',
          record,
          `Web code syntax "${record.web}" is not var(--name).`
        )
      );
      continue;
    }
    const name = match[1];
    byCodeSyntax.set(name, [...(byCodeSyntax.get(name) ?? []), record]);
    const expected = expectedCodeSyntax(record.collection, record.path);
    if (name !== expected) {
      warnings.push(
        problem(
          'CODE_SYNTAX_MISMATCH',
          record,
          `Web code syntax ${name} does not follow the path.`,
          { actual: name, expected }
        )
      );
    }
  }
  for (const [name, owners] of byCodeSyntax) {
    if (owners.length > 1) {
      warnings.push(
        problem(
          'DUPLICATE_CODE_SYNTAX',
          owners[0],
          `${name} is used by ${owners.length} variables: ${owners.map((r) => `${r.collection}/${r.path}`).join(', ')}.`
        )
      );
    }
  }
  return warnings;
}

export function validateSource(source) {
  const errors = [];
  if (!source || typeof source !== 'object') {
    return {
      errors: [problem('INVALID_SOURCE', null, 'The merged token file is not a JSON object.')],
      warnings: [],
      records: [],
    };
  }
  for (const [collection, modes] of Object.entries(COLLECTIONS)) {
    for (const mode of modes) {
      const set = source[setName(collection, mode)];
      if (!set || typeof set !== 'object') {
        errors.push(
          problem(
            'MISSING_SET',
            { set: setName(collection, mode) },
            'Required collection mode is missing. Re-run `npm run tokens:v2:build` after unzipping every export.'
          )
        );
      }
    }
  }
  for (const key of Object.keys(source)) {
    const [collection] = key.split('/');
    if (!key.startsWith('$') && !(collection in COLLECTIONS)) {
      errors.push(problem('UNKNOWN_SET', { set: key }, 'Not a collection listed in COLLECTIONS.'));
    }
  }
  const records = loadRecords(source);
  const index = indexRecords(records);
  for (const record of records) {
    const error = validateValue(record) ?? validateReferences(record, index);
    if (error) errors.push(error);
  }
  validateCycles(records, index, errors);
  validateModeShapes(records, errors);
  validateNames(records, errors);
  return { errors, warnings: collectWarnings(records), records };
}

export function validateFile(file) {
  let source;
  try {
    source = JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (error) {
    return {
      errors: [problem('INVALID_JSON', null, `${file}: ${error.message}`)],
      warnings: [],
      records: [],
    };
  }
  return validateSource(source);
}

export const formatProblems = (problems) =>
  problems
    .map(
      (p) =>
        `  - [${p.code}] ${[p.set, p.path].filter(Boolean).join(' :: ') || '(file)'}: ${p.reason}`
    )
    .join('\n');
