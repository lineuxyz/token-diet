#!/usr/bin/env node
// A/B benchmark runner for agent skills, driven by the Claude Code CLI (`claude -p`).
// Zero dependencies. Node >= 18.
//
// token-diet extensions to the shared kit runner (kit flags unchanged, one flag added):
//   - a case may set "skill" to override the suite's default skill (multi-skill packs);
//   - installed mode copies every skill of the pack, like a real install;
//   - the report shows input tokens and, in installed mode, how often the skill was loaded;
//   - --baseline-append "<text>" adds text to the baseline arm only (a "be concise" control);
//   - --skill-arm-memory <file> (installed mode) copies <file> to CLAUDE.md in the skill arm's
//     folder, to measure skills installed together with an always-on snippet.
//
// Each case runs in two arms:
//   baseline  - neutral system prompt only
//   skill     - same neutral prompt + the skill (injected or installed, see --mode)
// and records real token usage, cost, latency and pass/fail of every check.
//
// Usage:
//   node evals/run.mjs [--cases evals/cases.json] [--model haiku] [--reps 3]
//                      [--concurrency 4] [--mode inject|installed] [--only id1,id2]
//                      [--out evals/results] [--budget-usd 10] [--dry-run]
//                      [--baseline-append "Answer concisely."] [--skill-arm-memory snippets/always-on.md]

import { spawn } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, cpSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir, homedir, userInfo } from 'node:os';
import { join, resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '..');
// Recorded in every result file. 1.1 = sandbox settings, acceptEdits, auto memory off.
// 1.2 = error results from the CLI or the judge are counted as errors, not as scored trials.
const RUNNER_VERSION = 'token-diet-run 1.2 (sandboxed, errors excluded)';
const NEUTRAL_SYSTEM_PROMPT =
  'You are a capable AI assistant working for a software developer. Follow the user request.';
const JUDGE_SYSTEM_PROMPT =
  'You are a strict, impartial grader. You only output a single JSON object, nothing else.';
const DEFAULT_TIMEOUT_MS = 6 * 60 * 1000;
const JUDGE_MODEL = process.env.SKILL_EVAL_JUDGE_MODEL || 'sonnet'; // token-diet: Haiku graded too erratically in our pilots
// Every run is sandboxed: Bash runs in the OS sandbox (writes outside the temp cwd and $TMPDIR
// fail), and auto memory is off so runs leave nothing under ~/.claude/projects.
const SANDBOX_SETTINGS = { sandbox: { enabled: true, autoAllowBashIfSandboxed: true, failIfUnavailable: true }, autoMemoryEnabled: false };

// ---------- args ----------
function parseArgs(argv) {
  const args = {
    cases: join(HERE, 'cases.json'),
    model: 'haiku',
    reps: 3,
    concurrency: 4,
    mode: 'inject',
    only: null,
    out: join(HERE, 'results'),
    budgetUsd: 10,
    dryRun: false,
    baselineAppend: null,
    skillArmMemory: null,
  };
  for (let i = 2; i < argv.length; i++) {
    const key = argv[i];
    const next = () => {
      const value = argv[++i];
      if (value === undefined) throw new Error(`Missing value for ${key}`);
      return value;
    };
    if (key === '--cases') args.cases = resolve(next());
    else if (key === '--model') args.model = next();
    else if (key === '--reps') args.reps = toPositiveInt(next(), key);
    else if (key === '--concurrency') args.concurrency = toPositiveInt(next(), key);
    else if (key === '--mode') args.mode = next();
    else if (key === '--only') args.only = next().split(',').map((s) => s.trim());
    else if (key === '--out') args.out = resolve(next());
    else if (key === '--budget-usd') args.budgetUsd = Number(next());
    else if (key === '--dry-run') args.dryRun = true;
    else if (key === '--baseline-append') args.baselineAppend = next();
    else if (key === '--skill-arm-memory') args.skillArmMemory = resolve(next());
    else throw new Error(`Unknown argument: ${key}`);
  }
  if (!['inject', 'installed'].includes(args.mode)) throw new Error('--mode must be inject or installed');
  if (args.skillArmMemory && (args.mode !== 'installed' || !existsSync(args.skillArmMemory))) {
    throw new Error('--skill-arm-memory needs --mode installed and an existing file');
  }
  if (!Number.isFinite(args.budgetUsd) || args.budgetUsd <= 0) throw new Error('--budget-usd must be a positive number');
  return args;
}

function toPositiveInt(value, name) {
  const n = Number.parseInt(value, 10);
  if (!Number.isFinite(n) || n < 1) throw new Error(`${name} must be a positive integer`);
  return n;
}

// ---------- suite loading ----------
function loadSuite(path) {
  const suite = JSON.parse(readFileSync(path, 'utf8'));
  if (!suite.skill || !Array.isArray(suite.cases)) {
    throw new Error('cases.json must have { "skill": "<skill-dir-name>", "cases": [...] }');
  }
  if (!/^[a-z0-9-]+$/.test(suite.skill)) throw new Error('skill name must be lowercase letters, digits and hyphens');
  const skillDir = join(REPO, 'skills', suite.skill);
  if (!existsSync(join(skillDir, 'SKILL.md'))) throw new Error(`No SKILL.md in ${skillDir}`);
  const ids = new Set();
  for (const c of suite.cases) {
    if (!c.id || !c.prompt || !Array.isArray(c.checks)) {
      throw new Error(`Case is missing id/prompt/checks: ${JSON.stringify(c).slice(0, 120)}`);
    }
    if (ids.has(c.id)) throw new Error(`Duplicate case id: ${c.id}`);
    ids.add(c.id);
    const caseSkill = c.skill ?? suite.skill;
    if (!/^[a-z0-9-]+$/.test(caseSkill) || !existsSync(join(REPO, 'skills', caseSkill, 'SKILL.md'))) {
      throw new Error(`Case ${c.id}: unknown skill ${caseSkill}`);
    }
    if (c.fixture && !existsSync(resolve(HERE, c.fixture))) throw new Error(`Case ${c.id}: fixture not found: ${c.fixture}`);
  }
  return { ...suite, skillDir };
}

// Inject mode: SKILL.md plus every .md under references/ (what an agent reads once the skill triggers).
function buildInjectedSkillText(skillDir, includeReferences) {
  const parts = [readFileSync(join(skillDir, 'SKILL.md'), 'utf8')];
  const refDir = join(skillDir, 'references');
  if (includeReferences && existsSync(refDir)) {
    for (const f of readdirSync(refDir).sort()) {
      if (f.endsWith('.md')) parts.push(`\n\n<!-- references/${f} -->\n` + readFileSync(join(refDir, f), 'utf8'));
    }
  }
  return parts.join('');
}

// ---------- claude process ----------
function runClaude({ prompt, model, cwd, systemPrompt, appendSystemPrompt, tools, maxTurns, timeoutMs }) {
  const args = ['-p', prompt, '--model', model, '--output-format', 'stream-json', '--verbose',
    '--no-session-persistence', '--strict-mcp-config', '--setting-sources', 'project'];
  if (systemPrompt) args.push('--system-prompt', systemPrompt);
  if (appendSystemPrompt) args.push('--append-system-prompt', appendSystemPrompt);
  args.push('--tools', tools ?? '');
  args.push('--settings', JSON.stringify(SANDBOX_SETTINGS));
  // Agentic cases run inside a throwaway temp directory: edits there are accepted, writes outside it are denied.
  if (tools) args.push('--permission-mode', 'acceptEdits');
  if (maxTurns) args.push('--max-turns', String(maxTurns));

  return new Promise((resolvePromise) => {
    const started = Date.now();
    const child = spawn('claude', args, { cwd, env: process.env, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => child.kill('SIGKILL'), timeoutMs ?? DEFAULT_TIMEOUT_MS);
    child.stdout.on('data', (d) => (stdout += d));
    child.stderr.on('data', (d) => (stderr += d));
    child.on('close', (code) => {
      clearTimeout(timer);
      resolvePromise(parseStream(stdout, stderr, code, Date.now() - started));
    });
    child.on('error', (err) => {
      clearTimeout(timer);
      resolvePromise({ error: `spawn failed: ${err.message}`, durationMs: Date.now() - started, toolUses: [] });
    });
  });
}

function parseStream(stdout, stderr, code, durationMs) {
  const toolUses = [];
  let final = null;
  for (const line of stdout.split('\n')) {
    if (!line.trim()) continue;
    let ev;
    try { ev = JSON.parse(line); } catch { continue; }
    if (ev.type === 'assistant' && Array.isArray(ev.message?.content)) {
      for (const block of ev.message.content) {
        if (block.type === 'tool_use') toolUses.push({ name: block.name, input: block.input });
      }
    }
    if (ev.type === 'result') final = ev;
  }
  if (!final) return { error: `no result event (exit ${code}): ${stderr.slice(0, 400)}`, durationMs, toolUses };
  // An error result (usage limit, API error) is not an answer; never score it as one.
  if (final.is_error) return { error: `claude error: ${String(final.result ?? '').slice(0, 300)}`, durationMs, toolUses };
  const u = final.usage ?? {};
  return {
    text: final.result ?? '',
    isError: Boolean(final.is_error),
    costUsd: final.total_cost_usd ?? 0,
    numTurns: final.num_turns ?? 0,
    outputTokens: u.output_tokens ?? 0,
    inputTokens: (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0),
    durationMs,
    toolUses,
  };
}

// ---------- checks ----------
const wordCount = (s) => (s.trim().match(/\S+/g) ?? []).length;

async function runCheck(check, run, cwd, casePrompt) {
  const text = run.text ?? '';
  switch (check.type) {
    case 'regex':
      return { pass: new RegExp(check.pattern, check.flags ?? 'i').test(text) };
    case 'not_regex':
      return { pass: !new RegExp(check.pattern, check.flags ?? 'i').test(text) };
    case 'max_words': {
      const n = wordCount(text);
      return { pass: n <= check.value, detail: `${n} words` };
    }
    case 'min_words': {
      const n = wordCount(text);
      return { pass: n >= check.value, detail: `${n} words` };
    }
    case 'tool_used': {
      const count = run.toolUses.filter((t) => new RegExp(check.name).test(t.name)).length;
      const min = check.min ?? 1;
      const max = check.max ?? Infinity;
      return { pass: count >= min && count <= max, detail: `${count} calls` };
    }
    case 'file_exists':
      return { pass: existsSync(join(cwd, check.path)) };
    case 'file_regex': {
      const p = join(cwd, check.path);
      if (!existsSync(p)) return { pass: false, detail: 'missing file' };
      return { pass: new RegExp(check.pattern, check.flags ?? 'i').test(readFileSync(p, 'utf8')) };
    }
    case 'judge':
      return judge(check, text, casePrompt);
    default:
      return { pass: false, detail: `unknown check type ${check.type}` };
  }
}

async function judge(check, answer, casePrompt) {
  const rubricPrompt = [
    'Grade the ANSWER against the CRITERION. Be strict and literal.',
    `TASK GIVEN TO THE ASSISTANT:\n<<<\n${casePrompt}\n>>>`,
    `ANSWER:\n<<<\n${answer}\n>>>`,
    `CRITERION: ${check.criterion}`,
    'Respond with JSON only: {"pass": true|false, "reason": "<one short sentence>"}',
  ].join('\n\n');
  const res = await runClaude({ prompt: rubricPrompt, model: JUDGE_MODEL, cwd: tmpdir(), systemPrompt: JUDGE_SYSTEM_PROMPT });
  if (res.error) return { pass: false, judgeError: true, detail: `judge error: ${res.error}`, judgeCostUsd: 0 };
  const match = res.text.match(/\{[\s\S]*\}/);
  try {
    const parsed = JSON.parse(match ? match[0] : res.text);
    return { pass: parsed.pass === true, detail: String(parsed.reason ?? ''), judgeCostUsd: res.costUsd };
  } catch {
    // Graders sometimes put unescaped quotes in "reason"; the verdict field is still readable.
    const verdict = res.text.match(/"pass"\s*:\s*(true|false)/);
    if (verdict) return { pass: verdict[1] === 'true', detail: `(lenient parse) ${res.text.slice(0, 200)}`, judgeCostUsd: res.costUsd };
    return { pass: false, detail: `judge returned non-JSON: ${res.text.slice(0, 120)}`, judgeCostUsd: res.costUsd };
  }
}

// ---------- one trial ----------
function prepareCwd(testCase, suite, arm, mode, skillArmMemory) {
  const cwd = mkdtempSync(join(tmpdir(), `skill-eval-${testCase.id}-`));
  if (testCase.fixture) cpSync(resolve(HERE, testCase.fixture), cwd, { recursive: true });
  if (arm === 'skill' && mode === 'installed') {
    // A real install brings every skill of the pack, so the agent has to pick the right one.
    for (const name of readdirSync(join(REPO, 'skills'))) {
      const src = join(REPO, 'skills', name);
      if (!existsSync(join(src, 'SKILL.md'))) continue;
      const target = join(cwd, '.claude', 'skills', name);
      mkdirSync(dirname(target), { recursive: true });
      cpSync(src, target, { recursive: true });
    }
    if (skillArmMemory) cpSync(skillArmMemory, join(cwd, 'CLAUDE.md'));
  }
  return cwd;
}

async function runTrial({ testCase, suite, arm, rep, args, injected }) {
  const cwd = prepareCwd(testCase, suite, arm, args.mode, args.skillArmMemory);
  const useInject = arm === 'skill' && args.mode === 'inject';
  const caseSkill = testCase.skill ?? suite.skill;
  // In installed mode the agent must be able to call the Skill tool to load the skill.
  // Both arms get the same tool list so the comparison stays fair.
  const caseTools = testCase.tools ?? '';
  const tools = args.mode === 'installed' && !/\bSkill\b/.test(caseTools)
    ? [caseTools, 'Skill'].filter(Boolean).join(',')
    : caseTools;
  const run = await runClaude({
    prompt: testCase.prompt,
    model: args.model,
    cwd,
    systemPrompt: args.mode === 'installed' ? undefined : NEUTRAL_SYSTEM_PROMPT,
    appendSystemPrompt: useInject ? injected[caseSkill] : (arm === 'baseline' ? args.baselineAppend ?? undefined : undefined),
    tools,
    maxTurns: testCase.max_turns,
    timeoutMs: testCase.timeout_ms,
  });
  const checks = [];
  let judgeCostUsd = 0;
  if (!run.error) {
    for (const check of testCase.checks) {
      if (check.arms && !check.arms.includes(arm)) continue;
      const result = await runCheck(check, run, cwd, testCase.prompt);
      judgeCostUsd += result.judgeCostUsd ?? 0;
      checks.push({ type: check.type, label: check.label ?? check.criterion ?? check.pattern ?? check.type, ...result });
    }
  }
  // A judge that could not answer makes the trial unscoreable; report it as an error, not a fail.
  const judgeFailure = checks.find((c) => c.judgeError);
  if (judgeFailure && !run.error) run.error = judgeFailure.detail;
  const passed = !run.error && checks.every((c) => c.pass);
  const skillLoaded = (run.toolUses ?? []).some((t) => t.name === 'Skill' && JSON.stringify(t.input ?? {}).includes(caseSkill));
  return { caseId: testCase.id, skill: caseSkill, arm, rep, cwd, passed, checks, judgeCostUsd, skillLoaded, ...run };
}

// ---------- scheduling ----------
async function pool(tasks, limit, onDone) {
  const results = [];
  let index = 0;
  async function worker() {
    while (index < tasks.length) {
      const my = index++;
      results[my] = await tasks[my]();
      onDone(results[my]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, tasks.length) }, worker));
  return results;
}

// ---------- privacy ----------
// Result files are committed, so strip machine-specific paths and the local user name.
export function sanitize(value) {
  let text = JSON.stringify(value);
  const home = homedir();
  let user = '';
  try { user = userInfo().username; } catch { /* no user info on this platform */ }
  if (home) text = text.split(home).join('~');
  text = text.replace(/(\/private)?\/var\/folders\/[^/"\\]+\/[^/"\\]+\/T/g, '<tmp>');
  text = text.replace(/\/private\/tmp\/[^/"\\\s]+/g, '<tmp>');
  if (user && user.length > 2) text = text.split(user).join('user');
  return JSON.parse(text);
}

// ---------- reporting ----------
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const median = (xs) => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
const pct = (a, b) => (b ? `${(((a - b) / b) * 100).toFixed(1)}%` : 'n/a');

function armStats(list) {
  const ok = list.filter((t) => !t.error);
  return {
    n: list.length,
    passRate: ok.length ? ok.filter((t) => t.passed).length / ok.length : 0, // errors are reported apart
    outputTokensMedian: median(ok.map((t) => t.outputTokens)),
    inputTokensMedian: median(ok.map((t) => t.inputTokens)),
    skillLoadRate: ok.length ? ok.filter((t) => t.skillLoaded).length / ok.length : 0,
    costMean: mean(ok.map((t) => t.costUsd)),
    durationMedianMs: median(ok.map((t) => t.durationMs)),
    errors: list.length - ok.length,
  };
}

function summarize(trials, suite) {
  const byCase = {};
  for (const t of trials) {
    byCase[t.caseId] ??= { baseline: [], skill: [] };
    byCase[t.caseId][t.arm].push(t);
  }
  const rows = Object.entries(byCase).map(([id, arms]) => ({ id, baseline: armStats(arms.baseline), skill: armStats(arms.skill) }));
  const sumOf = (arm, field) => trials.filter((t) => t.arm === arm && !t.error).reduce((a, t) => a + (t[field] ?? 0), 0);
  const totals = {
    baseline: { outputTokens: sumOf('baseline', 'outputTokens'), inputTokens: sumOf('baseline', 'inputTokens'), costUsd: sumOf('baseline', 'costUsd'), ...armStats(trials.filter((t) => t.arm === 'baseline')) },
    skill: { outputTokens: sumOf('skill', 'outputTokens'), inputTokens: sumOf('skill', 'inputTokens'), costUsd: sumOf('skill', 'costUsd'), ...armStats(trials.filter((t) => t.arm === 'skill')) },
    benchmarkCostUsd: trials.reduce((a, t) => a + (t.costUsd ?? 0) + (t.judgeCostUsd ?? 0), 0),
  };
  for (const r of rows) r.skillName = trials.find((t) => t.caseId === r.id)?.skill;
  return { skill: suite.skill, rows, totals };
}

function toMarkdown(summary, meta) {
  const lines = [
    `# Benchmark run: ${summary.skill}`,
    '',
    `- Date: ${meta.date}`,
    `- Model: \`${meta.model}\` (judge: \`${meta.judgeModel ?? "not recorded"}\`)`,
    `- Mode: \`${meta.mode}\`, repetitions per arm: ${meta.reps}`,
    `- Claude Code: \`${meta.claudeVersion}\``,
    `- Runner: \`${meta.runnerVersion ?? 'token-diet-run 1.0 (before the sandbox patch: bypassPermissions, auto memory on)'}\``,
    `- Total benchmark spend: $${summary.totals.benchmarkCostUsd.toFixed(4)}`,
    ...(meta.baselineAppend ? [`- Baseline arm system prompt also had: "${meta.baselineAppend}"`] : []),
    ...(meta.skillArmMemory ? [`- Skill arm also had \`${meta.skillArmMemory}\` as its project CLAUDE.md`] : []),
    '',
    `| Case | Skill | Pass (baseline) | Pass (skill) | Median output tokens (baseline -> skill) | Change | Median input tokens (baseline -> skill) | Change | Mean cost USD (baseline -> skill) |${meta.mode === 'installed' ? ' Skill loaded |' : ''} Errors |`,
    `|---|---|---|---|---|---|---|---|---|${meta.mode === 'installed' ? '---|' : ''}---|`,
  ];
  for (const r of summary.rows) {
    const loaded = meta.mode === 'installed' ? ` ${(r.skill.skillLoadRate * 100).toFixed(0)}% |` : '';
    lines.push(`| ${r.id} | ${r.skillName ?? summary.skill} | ${(r.baseline.passRate * 100).toFixed(0)}% | ${(r.skill.passRate * 100).toFixed(0)}% | ${r.baseline.outputTokensMedian} -> ${r.skill.outputTokensMedian} | ${pct(r.skill.outputTokensMedian, r.baseline.outputTokensMedian)} | ${r.baseline.inputTokensMedian} -> ${r.skill.inputTokensMedian} | ${pct(r.skill.inputTokensMedian, r.baseline.inputTokensMedian)} | ${r.baseline.costMean.toFixed(4)} -> ${r.skill.costMean.toFixed(4)} |${loaded} ${r.baseline.errors + r.skill.errors} |`);
  }
  const t = summary.totals;
  lines.push('', `**Overall:** pass rate ${(t.baseline.passRate * 100).toFixed(1)}% -> ${(t.skill.passRate * 100).toFixed(1)}%, total output tokens ${t.baseline.outputTokens} -> ${t.skill.outputTokens} (${pct(t.skill.outputTokens, t.baseline.outputTokens)}), total input tokens ${t.baseline.inputTokens} -> ${t.skill.inputTokens} (${pct(t.skill.inputTokens, t.baseline.inputTokens)}), agent cost $${t.baseline.costUsd.toFixed(4)} -> $${t.skill.costUsd.toFixed(4)} (${pct(t.skill.costUsd, t.baseline.costUsd)}).`);
  if (meta.mode === 'installed') lines.push('', `Skill loaded: the share of skill-arm trials in which the agent called the Skill tool for the case's skill. Overall: ${(t.skill.skillLoadRate * 100).toFixed(1)}%.`);
  lines.push('', 'Input tokens include cached prompt tokens (system prompt, tool definitions and, in the skill arm, the injected skill text).');
  return lines.join('\n') + '\n';
}

function claudeVersion() {
  return new Promise((res) => {
    const c = spawn('claude', ['--version']);
    let out = '';
    c.stdout.on('data', (d) => (out += d));
    c.on('close', () => res(out.trim()));
    c.on('error', () => res('unknown'));
  });
}

// ---------- main ----------
async function main() {
  const args = parseArgs(process.argv);
  const suite = loadSuite(args.cases);
  const cases = suite.cases.filter((c) => !args.only || args.only.includes(c.id));
  if (!cases.length) throw new Error('No cases selected');
  const injected = {};
  for (const name of new Set(cases.map((c) => c.skill ?? suite.skill))) {
    injected[name] = buildInjectedSkillText(join(REPO, 'skills', name), suite.include_references !== false);
  }
  const plan = [];
  for (const testCase of cases) {
    for (let rep = 1; rep <= args.reps; rep++) {
      for (const arm of ['baseline', 'skill']) plan.push({ testCase, arm, rep });
    }
  }
  console.log(`${suite.skill}: ${cases.length} cases x ${args.reps} reps x 2 arms = ${plan.length} runs on ${args.model} (${args.mode})`);
  if (args.dryRun) return;

  let spent = 0;
  let done = 0;
  const tasks = plan.map((p) => async () => {
    if (spent > args.budgetUsd) {
      return { caseId: p.testCase.id, arm: p.arm, rep: p.rep, error: 'skipped: budget exhausted', toolUses: [], passed: false };
    }
    return runTrial({ ...p, suite, args, injected });
  });
  const trials = await pool(tasks, args.concurrency, (t) => {
    spent += (t.costUsd ?? 0) + (t.judgeCostUsd ?? 0);
    done++;
    const status = t.error ? `ERROR ${t.error.slice(0, 80)}` : t.passed ? 'pass' : 'FAIL';
    console.log(`[${done}/${plan.length}] ${t.caseId} ${t.arm}#${t.rep} ${status} out=${t.outputTokens ?? '-'} $${spent.toFixed(3)}`);
  });

  const meta = { runnerVersion: RUNNER_VERSION, judgeModel: JUDGE_MODEL, date: new Date().toISOString(), model: args.model, mode: args.mode, reps: args.reps, claudeVersion: await claudeVersion(), baselineAppend: args.baselineAppend, skillArmMemory: args.skillArmMemory ? relative(REPO, args.skillArmMemory) : null, only: args.only };
  const summary = summarize(trials, suite);
  mkdirSync(args.out, { recursive: true });
  const stamp = `${meta.date.slice(0, 16).replace(':', '')}-${args.model}-${args.mode}${args.baselineAppend ? '-control' : ''}${args.skillArmMemory ? '-always-on' : ''}`;
  // Temp paths are machine-specific noise; drop them from the committed record.
  const publicTrials = trials.map(({ cwd, ...rest }) => rest);
  writeFileSync(join(args.out, `${stamp}.json`), JSON.stringify(sanitize({ meta, summary, trials: publicTrials }), null, 2));
  writeFileSync(join(args.out, `${stamp}.md`), toMarkdown(summary, meta));
  console.log('\n' + toMarkdown(summary, meta));
}

export { summarize, toMarkdown };

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(`run.mjs: ${err.message}`);
    process.exit(1);
  });
}
