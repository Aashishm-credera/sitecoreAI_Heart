import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');

export const resolveFromRoot = (relative) => path.resolve(ROOT, relative);
export const relativeToRoot = (absolute) => path.relative(ROOT, absolute);

/**
 * `--check` is what CI runs: nothing is written, and any output that differs from what is
 * committed is a failure. CI's git-diff gate only covers the legacy paths, so the v2 scripts
 * police their own outputs.
 */
export function createWriter({ check }) {
  const stale = [];
  return {
    write(relative, content) {
      const file = resolveFromRoot(relative);
      const current = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
      if (current === content) return;
      if (check) {
        stale.push(relative);
        return;
      }
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, content);
    },
    finish(command) {
      if (!stale.length) return;
      console.error(
        `Out of date, run \`npm run ${command}\` and commit the result:\n${stale.map((file) => `  - ${file}`).join('\n')}`
      );
      process.exit(1);
    },
  };
}
