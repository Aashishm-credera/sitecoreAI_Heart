import {
  COLLECTIONS,
  FONT_FAMILIES,
  NAMESPACES,
  PREFIX,
  ROOT_FONT_SIZE,
  UNIT_RULES,
} from '../token.config.mjs';

const REFERENCE_RE = /^\{([^{}]+)\}$/;

export const setName = (collection, mode) => `${collection}/${mode}`;

export function toKebab(segment) {
  return String(segment)
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

const kebabPath = (path) => path.split('/').map(toKebab).filter(Boolean).join('-');

export function cssName(collection, path) {
  const namespace = NAMESPACES.find(
    (rule) => rule.collection === collection && path.startsWith(rule.strip)
  );
  if (namespace) return `${namespace.css}${kebabPath(path.slice(namespace.strip.length))}`;
  return `--${PREFIX}-${kebabPath(path)}`;
}

/** The name Figma's Web code syntax would carry if it followed the variable path. Semantic
 * colors sit at the collection root in Figma, so their path alone lacks the `color` word. */
export function expectedCodeSyntax(collection, path) {
  return `--${kebabPath(collection === 'Color' ? `color/${path}` : path)}`;
}

function globToRegExp(glob) {
  const source = glob
    .split('/')
    .map((part) => (part === '**' ? '\u0000' : part.replace(/[.+?^${}()|[\]\\]/g, '\\$&')))
    .join('/')
    .replace(/\*/g, '[^/]+')
    .replace(/\/\u0000/g, '(?:/[^/]+)*')
    .replace(/\u0000\//g, '(?:[^/]+/)*');
  return new RegExp(`^${source}$`);
}

const UNIT_MATCHERS = UNIT_RULES.map((rule) => ({ ...rule, re: globToRegExp(rule.path) }));

export const unitRulesFor = (path) => UNIT_MATCHERS.filter((rule) => rule.re.test(path));

export const isFontFamily = (path) => /(^|\/)font-family$|^font\/family\//.test(path);

/** Walk one exported mode file into flat records, in file order. */
export function flattenSet(collection, mode, tree) {
  const records = [];
  const walk = (node, segments) => {
    for (const [key, child] of Object.entries(node)) {
      if (key.startsWith('$') || !child || typeof child !== 'object') continue;
      const next = [...segments, key];
      if (!('$value' in child)) {
        walk(child, next);
        continue;
      }
      const extensions = child.$extensions ?? {};
      const aliasData = extensions['com.figma.aliasData'];
      const web = extensions['com.figma.codeSyntax']?.WEB;
      const reference = typeof child.$value === 'string' ? child.$value.match(REFERENCE_RE) : null;
      records.push({
        collection,
        mode,
        set: setName(collection, mode),
        path: next.join('/'),
        type: child.$type,
        value: child.$value,
        description: child.$description,
        scopes: extensions['com.figma.scopes'] ?? [],
        web: typeof web === 'string' ? web : undefined,
        // `{text.inverse}`: a DTCG reference inside the same collection and mode.
        reference: reference ? reference[1].trim().split('.').join('/') : null,
        // Cross-collection aliases arrive already resolved, naming their target by path.
        alias: aliasData
          ? { collection: aliasData.targetVariableSetName, path: aliasData.targetVariableName }
          : null,
      });
    }
  };
  walk(tree, []);
  return records;
}

export function loadRecords(source) {
  const records = [];
  for (const [collection, modes] of Object.entries(COLLECTIONS)) {
    for (const mode of modes) {
      const tree = source[setName(collection, mode)];
      if (tree && typeof tree === 'object') records.push(...flattenSet(collection, mode, tree));
    }
  }
  return records;
}

/** Index by `set::path`, plus single-mode collections by `collection::path` so a breakpoint
 * mode can alias a primitive without knowing the primitive's mode name. */
export function indexRecords(records) {
  const bySet = new Map();
  const byCollection = new Map();
  for (const record of records) {
    bySet.set(`${record.set}::${record.path}`, record);
    if (COLLECTIONS[record.collection]?.length === 1) {
      byCollection.set(`${record.collection}::${record.path}`, record);
    }
  }
  return {
    bySet,
    /** The record a token points at, or null when it holds a literal. */
    target(record) {
      if (record.reference) return bySet.get(`${record.set}::${record.reference}`) ?? undefined;
      if (!record.alias) return null;
      const { collection, path } = record.alias;
      return (
        bySet.get(`${setName(collection, record.mode)}::${path}`) ??
        byCollection.get(`${collection}::${path}`)
      );
    },
  };
}

const round = (value) => Number(value.toFixed(4));

function formatColor({ hex, alpha }) {
  const rgb = hex.toLowerCase();
  if (alpha === undefined || alpha >= 1) return rgb;
  const [r, g, b] = [1, 3, 5].map((offset) => parseInt(rgb.slice(offset, offset + 2), 16));
  return `rgb(${r} ${g} ${b} / ${round(alpha)})`;
}

function formatNumber(value, unit) {
  if (unit === 'rem') return value === 0 ? '0' : `${round(value / ROOT_FONT_SIZE)}rem`;
  if (unit === 'px') return value === 0 ? '0' : `${round(value)}px`;
  if (unit === 'ratio') return String(round(value / 100));
  return String(round(value));
}

/** The literal CSS value of a resolved Figma value. */
export function formatLiteral(record, value = record.value) {
  if (record.type === 'color') return formatColor(value);
  if (record.type === 'number') return formatNumber(value, unitRulesFor(record.path)[0]?.unit);
  if (isFontFamily(record.path)) return FONT_FAMILIES[value];
  return String(value);
}

const unitOf = (record) => (record.type === 'number' ? unitRulesFor(record.path)[0]?.unit : null);

/**
 * The value written to CSS. An alias stays a live `var()` link, so the chain is visible in
 * devtools and a primitive change flows downstream, unless the two ends use different units
 * (a px stroke aliasing the rem spacing scale), where the converted literal is written instead.
 */
export function cssValue(record, index) {
  const target = index.target(record);
  if (target && unitOf(target) === unitOf(record)) {
    return `var(${cssName(target.collection, target.path)})`;
  }
  return resolvedValue(record, index);
}

/** The fully resolved CSS literal, following same-collection references to their end. */
export function resolvedValue(record, index) {
  const seen = new Set([record]);
  let current = record;
  while (current.reference) {
    current = index.target(current);
    if (!current || seen.has(current)) return undefined;
    seen.add(current);
  }
  return formatLiteral(record, current.value);
}
