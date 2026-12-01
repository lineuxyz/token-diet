#!/usr/bin/env node
// Applies the runner's privacy filter to result files written before it existed.
//   node evals/sanitize-results.mjs evals/results/*.json
import { readFileSync, writeFileSync } from 'node:fs';
import { sanitize } from './run.mjs';

for (const file of process.argv.slice(2)) {
  writeFileSync(file, JSON.stringify(sanitize(JSON.parse(readFileSync(file, 'utf8'))), null, 2));
  console.log(`sanitized ${file}`);
}
