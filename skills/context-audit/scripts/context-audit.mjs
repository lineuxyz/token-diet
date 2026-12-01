#!/usr/bin/env node
// context-audit: measures what Claude Code and OpenAI Codex load into context at every
// session start, ranks the biggest offenders and suggests cuts. Read-only. No network.
// No dependencies. Node >= 18.

import { homedir } from 'node:os';
import { resolve } from 'node:path';
import { existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { discoverClaude, discoverCodex, displayPath } from './discover.mjs';
import { analyzeHost } from './analyze.mjs';

const VERSION = '1.0.0';
const DEFAULT_CONTEXT_WINDOW = 200000;
const DEFAULT_TOP = 10;
const EXIT = Object.freeze({ ok: 0, overBudget: 1, usage: 2 });

const HELP = `context-audit ${VERSION}: measure the context your agent loads at every session start.

Usage: node context-audit.mjs [options]

  --project <dir>         project to audit (default: current directory)
  --home <dir>            home folder holding .claude/ and .codex/ (default: your home)
  --host <claude|codex|all>  which host to audit (default: all)
  --context-window <n>    model context window in tokens, for the skill listing budget (default: ${DEFAULT_CONTEXT_WINDOW})
  --stop-at <dir>         stop the upward CLAUDE.md search at this folder (default: filesystem root)
  --top <n>               rows to show per host (default: ${DEFAULT_TOP})
  --max-tokens <n>        exit 1 if any host loads more than n tokens (for CI)
  --json                  machine-readable output
  -h, --help              this help
  --version               print the version

Reads files only. Never writes, moves or deletes anything, and makes no network calls.
Token counts are estimates (see docs/how-it-works.md for the method and its measured error).
Exit codes: 0 ok, 1 over --max-tokens, 2 usage error.`;

export function parseArgs(argv) {
  const args = { project: process.cwd(), home: homedir(), host: 'all', contextWindow: DEFAULT_CONTEXT_WINDOW, stopAt: null, top: DEFAULT_TOP, maxTokens: null, json: false, help: false, version: false };
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i];
    const next = () => {
      const v = argv[++i];
      if (v === undefined || v.startsWith('--')) throw new UsageError(`${key} needs a value`);
      return v;
    };
    const positiveInt = (v) => {
      const n = Number(v);
      if (!Number.isInteger(n) || n < 1) throw new UsageError(`${key} must be a positive integer`);
      return n;
    };
    if (key === '--project') args.project = resolve(next());
    else if (key === '--home') args.home = resolve(next());
    else if (key === '--host') args.host = next();
    else if (key === '--context-window') args.contextWindow = positiveInt(next());
    else if (key === '--stop-at') args.stopAt = resolve(next());
    else if (key === '--top') args.top = positiveInt(next());
    else if (key === '--max-tokens') args.maxTokens = positiveInt(next());
    else if (key === '--json') args.json = true;
    else if (key === '-h' || key === '--help') args.help = true;
    else if (key === '--version') args.version = true;
    else throw new UsageError(`unknown option ${key} (see --help)`);
  }
  if (!['claude', 'codex', 'all'].includes(args.host)) throw new UsageError('--host must be claude, codex or all');
  for (const [flag, dir] of [['--project', args.project], ['--home', args.home]]) {
    if (!existsSync(dir) || !statSync(dir).isDirectory()) throw new UsageError(`${flag}: not a directory: ${dir}`);
  }
  return args;
}

class UsageError extends Error {}

export function audit(args) {
  const ctx = { home: args.home, project: args.project, stopAt: args.stopAt };
  const display = (p) => displayPath(p, ctx);
  const hosts = [];
  if (args.host !== 'codex') hosts.push(analyzeHost(discoverClaude(ctx), { contextWindow: args.contextWindow, display }));
  if (args.host !== 'claude') hosts.push(analyzeHost(discoverCodex(ctx), { contextWindow: args.contextWindow, display }));
  return { version: VERSION, contextWindow: args.contextWindow, hosts };
}

const fmt = (n) => n.toLocaleString('en-US');
const LABEL = { claude: 'Claude Code', codex: 'OpenAI Codex' };

export function renderText(report, top) {
  const out = ['context-audit (read-only). Token counts are estimates.', ''];
  for (const h of report.hosts) {
    out.push(`${LABEL[h.host]}: about ${fmt(h.totalTokens)} tokens load at every session start`);
    out.push(`  files ${fmt(h.breakdown.files)} | skill and command listing ${fmt(h.breakdown.skillListing)} | agent listing ${fmt(h.breakdown.agentListing)}`);
    if (!h.rows.length) {
      out.push('  nothing found', '');
      continue;
    }
    out.push('', '   #  tokens  share  kind              source');
    h.rows.slice(0, top).forEach((r, idx) => {
      const share = r.requestedOnly ? '*' : `${h.totalTokens ? Math.round((r.tokens / h.totalTokens) * 100) : 0}%`;
      out.push(`  ${String(idx + 1).padStart(2)}  ${fmt(r.tokens).padStart(6)}  ${share.padStart(5)}  ${r.kind.padEnd(16)}  ${r.source}`);
    });

    if (h.rows.length > top) out.push(`  ... ${h.rows.length - top} more (use --top or --json)`);
    if (h.listingCap.droppedDescriptions) {
      out.push(`  * requested, not loaded: skill descriptions ask for ${fmt(h.listingCap.requestedTokens)} tokens. Claude Code caps them near ${fmt(h.listingCap.budgetTokens)}; with the names it keeps, about ${fmt(h.listingCap.loadedTokens)} load.`);
    }
    const cond = h.onDemand.conditionalRules;
    if (cond.length) out.push('', `  Loaded only when matching files are touched: ${cond.length} rule(s) with paths, about ${fmt(cond.reduce((a, c) => a + c.tokens, 0))} tokens.`);
    if (h.onDemand.hiddenSkills) out.push(`  Not in the listing: ${h.onDemand.hiddenSkills} skill(s) with disable-model-invocation.`);
    if (h.findings.length) {
      out.push('', '  Suggested cuts');
      h.findings.slice(0, top).forEach((f, idx) => {
        const saves = f.saves ? ` (saves about ${fmt(f.saves)} tokens)` : '';
        out.push(`  ${idx + 1}. [${f.severity}] ${f.target}${saves}`, `     ${f.message}`);
      });
      if (h.findings.length > top) out.push(`  ... ${h.findings.length - top} more finding(s) (use --top or --json)`);
    }
    out.push('');
  }
  return out.join('\n');
}

function main() {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (err) {
    if (err instanceof UsageError) {
      console.error(`context-audit: ${err.message}`);
      process.exit(EXIT.usage);
    }
    throw err;
  }
  if (args.help) { console.log(HELP); return; }
  if (args.version) { console.log(VERSION); return; }
  const report = audit(args);
  console.log(args.json ? JSON.stringify(report, null, 2) : renderText(report, args.top));
  if (args.maxTokens && report.hosts.some((h) => h.totalTokens > args.maxTokens)) process.exitCode = EXIT.overBudget;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) main();
