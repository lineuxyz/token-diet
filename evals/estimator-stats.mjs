#!/usr/bin/env node
// Prints the error statistics quoted in docs/how-it-works.md for the context-audit estimator.
//   node evals/estimator-stats.mjs
// Reads evals/results/token-calibration.json (fitting set) and, if present,
// evals/results/token-holdout.json (files not used for fitting). Rows whose file changed since
// it was measured are skipped and reported.

import { existsSync, readFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { estimateTokens, textFeatures } from '../skills/context-audit/scripts/estimate.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const load = (name) => {
  const p = join(REPO, 'evals', 'results', name);
  return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null;
};
const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const pct = (x) => `${x.toFixed(1)}%`;

function rowsFor(data, model) {
  const out = [];
  for (const r of data.rows.filter((x) => x.model === model)) {
    const text = readFileSync(join(REPO, r.file), 'utf8');
    if (text.length !== r.chars) { console.log(`skip (changed since measured): ${r.file}`); continue; }
    out.push({ ...r, text });
  }
  return out;
}

function errors(rows, estimate) {
  return rows.map((r) => ((estimate(r) - r.tokens) / r.tokens) * 100);
}

// Least squares on relative error for the two-feature model, used for leave-one-out.
function fit(rows) {
  const X = rows.map((r) => { const f = textFeatures(r.text); return [f.wordPieces, f.marks]; });
  const A = [[0, 0], [0, 0]];
  const b = [0, 0];
  X.forEach((x, i) => {
    const w = 1 / (rows[i].tokens ** 2);
    for (let j = 0; j < 2; j++) { b[j] += w * x[j] * rows[i].tokens; for (let k = 0; k < 2; k++) A[j][k] += w * x[j] * x[k]; }
  });
  const det = A[0][0] * A[1][1] - A[0][1] * A[1][0];
  return [(b[0] * A[1][1] - b[1] * A[0][1]) / det, (A[0][0] * b[1] - A[1][0] * b[0]) / det];
}

const cal = load('token-calibration.json');
for (const model of ['haiku', 'sonnet', 'opus']) {
  const rows = rowsFor(cal, model);
  if (!rows.length) continue;
  const est = errors(rows, (r) => estimateTokens(r.text)).map(Math.abs);
  const c4 = errors(rows, (r) => r.chars / 4);
  console.log(`${model}: ${rows.length} calibration files | estimator median ${pct(median(est))}, worst ${pct(Math.max(...est))} | chars/4 median ${pct(median(c4))}, range ${pct(Math.max(...c4))} to ${pct(Math.min(...c4))}`);
}

const haiku = rowsFor(cal, 'haiku');
const loo = haiku.map((r, i) => {
  const [a, b] = fit(haiku.filter((_, j) => j !== i));
  const f = textFeatures(r.text);
  return Math.abs(((a * f.wordPieces + b * f.marks) - r.tokens) / r.tokens) * 100;
});
console.log(`leave-one-out (haiku): mean ${pct(loo.reduce((x, y) => x + y, 0) / loo.length)}, median ${pct(median(loo))}, worst ${pct(Math.max(...loo))}`);

const byFile = {};
for (const r of cal.rows) (byFile[r.file] ??= []).push(r.tokens);
const spread = Object.values(byFile).map((t) => ((Math.max(...t) - Math.min(...t)) / Math.min(...t)) * 100);
console.log(`model spread: largest difference between models on one file ${pct(Math.max(...spread))}`);

const hold = load('token-holdout.json');
if (hold) {
  for (const model of ['haiku', 'sonnet']) {
    const rows = rowsFor(hold, model);
    if (!rows.length) continue;
    const est = errors(rows, (r) => estimateTokens(r.text));
    const c4 = errors(rows, (r) => r.chars / 4);
    console.log(`holdout ${model}: ${rows.length} files | estimator median ${pct(median(est.map(Math.abs)))}, worst ${pct(Math.max(...est.map(Math.abs)))} | chars/4 median ${pct(median(c4))}`);
    for (const [i, r] of rows.entries()) console.log(`   ${r.file}: real ${r.tokens}, estimate ${estimateTokens(r.text)} (${pct(est[i])}), chars/4 ${Math.round(r.chars / 4)}`);
  }
}
