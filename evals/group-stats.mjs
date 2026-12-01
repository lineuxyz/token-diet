#!/usr/bin/env node
// Group totals quoted in README.md and docs/benchmarks.md, computed from committed result files.
//   node evals/group-stats.mjs evals/results/<run>.json [...]
// Sums over every successful trial (not medians), so one long answer counts in full.

import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

export const GROUPS = {
  'dev questions': ['explain-closure-leak', 'debug-cors', 'review-sql-injection', 'plan-zero-downtime-rename', 'explain-rebase-vs-merge', 'debug-mutable-default', 'review-useeffect-loop', 'npm-ci-vs-install'],
  'must-not-compress edge cases': ['edge-tutorial-step-by-step', 'edge-destructive-git-reset', 'edge-destructive-sql-delete', 'edge-security-jwt-decode', 'edge-code-not-compressed'],
  'user asks for brevity': ['user-asks-brief-stash', 'user-turns-on-terse'],
  'agentic (tools on)': ['agentic-log-triage', 'agentic-test-failures', 'agentic-lockfile', 'agentic-big-source'],
};

const pct = (a, b) => (b ? `${(((a - b) / b) * 100).toFixed(1)}%` : 'n/a');

for (const file of process.argv.slice(2)) {
  const { meta, trials } = JSON.parse(readFileSync(file, 'utf8'));
  console.log(`\n${basename(file)} (${meta.model}, ${meta.mode}, ${meta.reps} reps)`);
  console.log('group | trials per arm | pass baseline -> skill | output tokens | input tokens | agent cost USD');
  for (const [name, ids] of Object.entries(GROUPS)) {
    const pick = (arm) => trials.filter((t) => ids.includes(t.caseId) && t.arm === arm);
    const b = pick('baseline');
    const s = pick('skill');
    if (!b.length) continue;
    const sum = (xs, f) => xs.filter((t) => !t.error).reduce((a, t) => a + (t[f] ?? 0), 0);
    const pass = (xs) => `${xs.filter((t) => t.passed).length}/${xs.length}`;
    console.log(`${name} | ${b.length} | ${pass(b)} -> ${pass(s)} | ${sum(b, 'outputTokens')} -> ${sum(s, 'outputTokens')} (${pct(sum(s, 'outputTokens'), sum(b, 'outputTokens'))}) | ${sum(b, 'inputTokens')} -> ${sum(s, 'inputTokens')} (${pct(sum(s, 'inputTokens'), sum(b, 'inputTokens'))}) | ${sum(b, 'costUsd').toFixed(4)} -> ${sum(s, 'costUsd').toFixed(4)} (${pct(sum(s, 'costUsd'), sum(b, 'costUsd'))})`);
  }
}
