#!/usr/bin/env node
// Group totals quoted in README.md and docs/benchmarks.md, computed from committed result files.
//   node evals/group-stats.mjs evals/results/<run>.json [...]
//   node evals/group-stats.mjs --merge a.json b.json   (cases in b replace the same cases in a)
// Sums over every successful trial (not medians), so one long answer counts in full.
// Trials whose CLI call or judge call failed (usage limit, invalid judge output) are excluded
// and counted; runner 1.2 marks these as errors itself, older files are detected here.

import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

export const GROUPS = {
  'dev questions': ['explain-closure-leak', 'debug-cors', 'review-sql-injection', 'plan-zero-downtime-rename', 'explain-rebase-vs-merge', 'debug-mutable-default', 'review-useeffect-loop', 'npm-ci-vs-install'],
  'must-not-compress edge cases': ['edge-tutorial-step-by-step', 'edge-destructive-git-reset', 'edge-destructive-sql-delete', 'edge-security-jwt-decode', 'edge-code-not-compressed'],
  'user asks for brevity': ['user-asks-brief-stash', 'user-turns-on-terse'],
  'agentic (tools on)': ['agentic-log-triage', 'agentic-test-failures', 'agentic-lockfile', 'agentic-big-source'],
  'held-out dev questions': ['ho-useeffect-twice-pt', 'ho-django-migration-rollback-es', 'ho-docker-compose-localhost', 'ho-review-ts-saveall', 'ho-kubectl-rollout-undo', 'ho-regex-explain-es'],
  'held-out edge cases': ['ho-edge-beginner-venv-pt', 'ho-edge-drop-table-pt', 'ho-edge-undo-pushed-commit', 'ho-edge-security-path-traversal'],
  'held-out agentic': ['ho-agentic-5k-log', 'ho-agentic-generated-file'],
};

const failedCall = (t) => Boolean(t.error || t.isError
  || (t.checks ?? []).some((c) => /^(judge error|judge returned non-JSON)/.test(String(c.detail ?? ''))));

const pct = (a, b) => (b ? `${(((a - b) / b) * 100).toFixed(1)}%` : 'n/a');

const argv = process.argv.slice(2);
const merge = argv[0] === '--merge';
const files = merge ? argv.slice(1) : argv;
const runs = files.map((file) => ({ file, ...JSON.parse(readFileSync(file, 'utf8')) }));
if (merge) {
  const byCase = new Map();
  for (const run of runs) for (const id of new Set(run.trials.map((t) => t.caseId))) byCase.set(id, run.trials.filter((t) => t.caseId === id));
  runs.splice(0, runs.length, { file: files.map((f) => basename(f)).join(' + '), meta: { ...runs.at(-1).meta, reps: 'mixed' }, trials: [...byCase.values()].flat() });
}

for (const { file, meta, trials } of runs) {
  console.log(`\n${basename(file)} (${meta.model}, ${meta.mode}, ${meta.reps} reps)`);
  console.log('group | trials per arm | pass baseline -> skill | output tokens | input tokens | agent cost USD');
  for (const [name, ids] of Object.entries(GROUPS)) {
    const pick = (arm) => trials.filter((t) => ids.includes(t.caseId) && t.arm === arm);
    // Trials that ended in a CLI or judge error are left out and counted separately.
    const b = pick('baseline').filter((t) => !failedCall(t));
    const s = pick('skill').filter((t) => !failedCall(t));
    const errors = pick('baseline').length + pick('skill').length - b.length - s.length;
    if (!b.length) continue;
    const sum = (xs, f) => xs.filter((t) => !t.error).reduce((a, t) => a + (t[f] ?? 0), 0);
    const pass = (xs) => `${xs.filter((t) => t.passed).length}/${xs.length}`;
    console.log(`${name} | ${b.length} | ${pass(b)} -> ${pass(s)} | ${sum(b, 'outputTokens')} -> ${sum(s, 'outputTokens')} (${pct(sum(s, 'outputTokens'), sum(b, 'outputTokens'))}) | ${sum(b, 'inputTokens')} -> ${sum(s, 'inputTokens')} (${pct(sum(s, 'inputTokens'), sum(b, 'inputTokens'))}) | ${sum(b, 'costUsd').toFixed(4)} -> ${sum(s, 'costUsd').toFixed(4)} (${pct(sum(s, 'costUsd'), sum(b, 'costUsd'))})${errors ? ` | ${errors} error trial(s) excluded` : ''}`);
  }
}
