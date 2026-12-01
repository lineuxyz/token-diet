#!/usr/bin/env node
// Measures how many input tokens real files cost, using the Claude Code CLI, so the
// context-audit estimator can be checked against ground truth.
//
// For each sample file it runs `claude -p` twice with tools off and a fixed prompt:
// once with a one-word system prompt, once with the file as the system prompt.
// The difference in reported input tokens (input + cache creation + cache read) is the
// file's token count on that model. Costs a few cents per model.
//
//   node evals/calibrate-tokens.mjs [--models haiku,sonnet] [--out evals/results/token-calibration.json] file...

import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { relative, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function parseArgs(argv) {
  const args = { models: ['haiku', 'sonnet'], out: resolve(REPO, 'evals/results/token-calibration.json'), files: [] };
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === '--models') args.models = argv[++i].split(',');
    else if (argv[i] === '--out') args.out = resolve(argv[++i]);
    else args.files.push(resolve(argv[i]));
  }
  if (!args.files.length) throw new Error('give at least one sample file');
  return args;
}

function inputTokens(model, systemPrompt) {
  const res = spawnSync('claude', ['-p', 'Reply with the single word OK.', '--model', model,
    '--output-format', 'json', '--no-session-persistence', '--strict-mcp-config',
    '--setting-sources', 'project', '--tools', '', '--system-prompt', systemPrompt],
  { encoding: 'utf8', cwd: '/tmp', maxBuffer: 16 * 1024 * 1024 });
  if (res.status !== 0) throw new Error(`claude exited ${res.status}: ${res.stderr.slice(0, 300)}`);
  const out = JSON.parse(res.stdout);
  const u = out.usage ?? {};
  return { tokens: (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0), cost: out.total_cost_usd ?? 0 };
}

function main() {
  const args = parseArgs(process.argv);
  const rows = [];
  let cost = 0;
  for (const model of args.models) {
    const base = inputTokens(model, 'Assistant.');
    cost += base.cost;
    for (const file of args.files) {
      const text = readFileSync(file, 'utf8');
      const run = inputTokens(model, text);
      cost += run.cost;
      const tokens = run.tokens - base.tokens;
      const nonAscii = [...text].filter((ch) => ch.codePointAt(0) > 127).length;
      rows.push({ model, file: relative(REPO, file), chars: text.length, nonAsciiChars: nonAscii, tokens, charsPerToken: +(text.length / tokens).toFixed(3) });
      console.log(`${model}\t${tokens}\t${(text.length / tokens).toFixed(2)} chars/token\t${relative(REPO, file)}`);
    }
  }
  const version = spawnSync('claude', ['--version'], { encoding: 'utf8' }).stdout.trim();
  writeFileSync(args.out, JSON.stringify({ date: new Date().toISOString(), claudeVersion: version, costUsd: +cost.toFixed(4), rows }, null, 2) + '\n');
  console.log(`spent $${cost.toFixed(4)}; wrote ${relative(REPO, args.out)}`);
}

try { main(); } catch (err) { console.error(`calibrate-tokens: ${err.message}`); process.exit(1); }
