#!/usr/bin/env node

/**
 * Combines the per-collection, per-mode Figma exports into the one file the validator and
 * generator read. Figma's variables export is one zip per collection holding one
 * `<mode>.tokens.json` per mode; each zip is unpacked as-is into `figma/<Collection>/`.
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { COLLECTIONS, FIGMA_EXPORT_DIR, MERGED_SOURCE } from '../token.config.mjs';
import { createWriter, resolveFromRoot } from './io.mjs';
import { setName } from './model.mjs';

const MODE_FILE_SUFFIX = '.tokens.json';

export function mergeExports(exportDir) {
  const errors = [];
  const merged = {
    $metadata: {
      source: 'Figma variables export, merged by design-tokens/v2/scripts/merge.mjs',
      collections: COLLECTIONS,
      tokenSetOrder: Object.entries(COLLECTIONS).flatMap(([collection, modes]) =>
        modes.map((mode) => setName(collection, mode))
      ),
    },
  };

  const folders = fs.existsSync(exportDir)
    ? fs.readdirSync(exportDir, { withFileTypes: true }).filter((entry) => entry.isDirectory())
    : [];
  for (const folder of folders) {
    if (!(folder.name in COLLECTIONS)) {
      errors.push(
        `figma/${folder.name}/ is not a known collection. Add it to COLLECTIONS in design-tokens/v2/token.config.mjs, or remove the folder.`
      );
    }
  }

  for (const [collection, modes] of Object.entries(COLLECTIONS)) {
    const dir = path.join(exportDir, collection);
    const present = fs.existsSync(dir)
      ? fs.readdirSync(dir).filter((file) => file.endsWith(MODE_FILE_SUFFIX))
      : [];
    for (const file of present) {
      const mode = file.slice(0, -MODE_FILE_SUFFIX.length);
      if (!modes.includes(mode)) {
        errors.push(
          `figma/${collection}/${file}: unexpected mode "${mode}" (expected ${modes.join(', ')}).`
        );
      }
    }

    for (const mode of modes) {
      const file = `${mode}${MODE_FILE_SUFFIX}`;
      const label = `figma/${collection}/${file}`;
      if (!present.includes(file)) {
        errors.push(
          `${label} is missing. Export the "${collection}" collection from Figma and unzip it into figma/${collection}/.`
        );
        continue;
      }
      let tree;
      try {
        tree = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
      } catch (error) {
        errors.push(`${label} is not valid JSON: ${error.message}`);
        continue;
      }
      const { $extensions: fileExtensions, ...tokens } = tree;
      const exportedMode = fileExtensions?.['com.figma.modeName'];
      if (exportedMode !== mode) {
        errors.push(
          `${label} was exported from mode "${exportedMode}", not "${mode}". Was a file renamed or unzipped into the wrong folder?`
        );
      }
      merged[setName(collection, mode)] = tokens;
    }
  }

  return { merged, errors };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const check = process.argv.includes('--check');
  const { merged, errors } = mergeExports(resolveFromRoot(FIGMA_EXPORT_DIR));
  if (errors.length) {
    console.error(`Merging the Figma exports failed:\n${errors.map((e) => `  - ${e}`).join('\n')}`);
    process.exit(1);
  }
  const writer = createWriter({ check });
  writer.write(MERGED_SOURCE, `${JSON.stringify(merged, null, 2)}\n`);
  writer.finish('tokens:v2:build');
  console.log(
    `${check ? 'Checked' : 'Merged'} ${merged.$metadata.tokenSetOrder.length} sets into ${MERGED_SOURCE}`
  );
}
