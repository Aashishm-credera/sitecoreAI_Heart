export const color = (hex, alpha = 1, extra = {}) => ({
  $type: 'color',
  $value: { colorSpace: 'srgb', components: [0, 0, 0], alpha, hex },
  ...extra,
});

export const number = (value, extra = {}) => ({ $type: 'number', $value: value, ...extra });
export const string = (value, extra = {}) => ({ $type: 'string', $value: value, ...extra });

export const web = (name) => ({ 'com.figma.codeSyntax': { WEB: `var(${name})` } });
export const aliasOf = (path, collection = 'Primitives') => ({
  'com.figma.aliasData': { targetVariableName: path, targetVariableSetName: collection },
});

/** A small export that passes validation, shaped like Figma's real per-mode files. */
export function validSource() {
  const spacing = (inset) => ({
    space: { inset: { md: number(inset, { $extensions: aliasOf(`scale/${inset}`) }) } },
  });
  const typography = (size) => ({
    type: {
      body: {
        md: {
          'font-family': string('Lub Dub', { $extensions: aliasOf('font/family/lub-dub') }),
          'font-size': number(size),
          'line-height': number(160, { $extensions: aliasOf('font/line-height/160') }),
          'font-weight': number(500),
          'font-style': string('normal'),
          bold: { 'font-weight': number(700), 'font-style': string('normal') },
        },
      },
    },
  });
  const grid = (columns) => ({ grid: { columns: number(columns) } });

  return {
    'Primitives/Value': {
      color: {
        neutral: { 900: color('#1D1B16', 1, { $extensions: web('--color-neutral-900') }) },
        black: { 'alpha-10': color('#000000', 0.1) },
      },
      scale: { 1: number(1), 16: number(16), 20: number(20) },
      font: {
        family: { 'lub-dub': string('Lub Dub') },
        'line-height': { 160: number(160) },
      },
    },
    'Color/Light': {
      text: {
        primary: color('#1D1B16', 1, {
          $extensions: { ...web('--color-text-primary'), ...aliasOf('color/neutral/900') },
        }),
      },
      label: { text: { grey: color('#1D1B16', 1, { $value: '{text.primary}' }) } },
    },
    'Shape/Value': {
      radius: { md: number(16, { $extensions: aliasOf('scale/16') }) },
      stroke: { sm: number(1, { $extensions: aliasOf('scale/1') }) },
    },
    'Spacing/sm': spacing(16),
    'Spacing/md': spacing(20),
    'Spacing/lg': spacing(20),
    'Spacing/xl': spacing(20),
    'Typography/sm': typography(14),
    'Typography/md': typography(16),
    'Typography/lg': typography(16),
    'Typography/xl': typography(16),
    'Grid/sm': grid(4),
    'Grid/md': grid(8),
    'Grid/lg': grid(12),
    'Grid/xl': grid(12),
  };
}
