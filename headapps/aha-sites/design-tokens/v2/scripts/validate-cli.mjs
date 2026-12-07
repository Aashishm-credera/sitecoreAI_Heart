#!/usr/bin/env node

import { MERGED_SOURCE } from '../token.config.mjs';
import { relativeToRoot, resolveFromRoot } from './io.mjs';
import { formatProblems, validateFile } from './validate.mjs';

const input = resolveFromRoot(process.argv[2] ?? MERGED_SOURCE);
const { errors, warnings } = validateFile(input);

if (errors.length) {
  console.error(
    `v2 design-token validation failed: ${errors.length} error(s) in ${relativeToRoot(input)}\n${formatProblems(errors)}`
  );
  process.exit(1);
}

console.log(
  `v2 design-token validation passed: ${relativeToRoot(input)} (${warnings.length} warning(s) for the design team, see design-tokens/v2/reports/issues.md)`
);
