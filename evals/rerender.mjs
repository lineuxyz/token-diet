#!/usr/bin/env node
// Re-renders the markdown summary of a committed result file with the current report code.
//   node evals/rerender.mjs evals/results/<file>.json > evals/results/<file>.md
import { readFileSync } from 'node:fs';
import { summarize, toMarkdown } from './run.mjs';

const file = process.argv[2];
if (!file) {
  console.error('usage: node evals/rerender.mjs <results.json>');
  process.exit(2);
}
const { meta, trials } = JSON.parse(readFileSync(file, 'utf8'));
process.stdout.write(toMarkdown(summarize(trials, { skill: 'terse-output' }), meta));
