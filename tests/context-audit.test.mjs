// Unit tests for skills/context-audit/scripts. Run: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { estimateTokens } from '../skills/context-audit/scripts/estimate.mjs';
import { parseFrontmatter, findImports, projectKey, discoverClaude, discoverCodex, displayPath } from '../skills/context-audit/scripts/discover.mjs';
import { pathHint, findDuplicates, listingCap } from '../skills/context-audit/scripts/analyze.mjs';
import { audit, parseArgs, renderText } from '../skills/context-audit/scripts/context-audit.mjs';
import { prepareSample } from './run-sample-audit.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPTS = join(REPO, 'skills', 'context-audit', 'scripts');
const CLI = join(SCRIPTS, 'context-audit.mjs');

function withSample(fn) {
  const sample = prepareSample();
  try { return fn(sample); } finally { sample.cleanup(); }
}

function sampleReport(extra = []) {
  return withSample((s) => {
    const report = audit(parseArgs(['--home', s.home, '--project', s.project, '--stop-at', s.root, ...extra]));
    return { report, text: renderText(report, 10), root: s.root };
  });
}

// ---------- estimator ----------
test('estimateTokens returns 0 for empty text', () => {
  assert.equal(estimateTokens(''), 0);
  assert.equal(estimateTokens(null), 0);
});

test('estimateTokens is within 16% of real CLI counts on the frozen calibration set', () => {
  const cal = JSON.parse(readFileSync(join(REPO, 'evals', 'results', 'token-calibration.json'), 'utf8'));
  const rows = cal.rows.filter((r) => r.model === 'haiku' && r.file.startsWith('evals/calibration-samples/'));
  assert.ok(rows.length >= 8, 'calibration set has at least 8 files');
  for (const r of rows) {
    const text = readFileSync(join(REPO, r.file), 'utf8');
    assert.equal(text.length, r.chars, `${r.file} changed since calibration; re-run evals/calibrate-tokens.mjs`);
    const err = Math.abs(estimateTokens(text) - r.tokens) / r.tokens;
    assert.ok(err <= 0.16, `${r.file}: estimate off by ${(err * 100).toFixed(1)}%`);
  }
});

test('estimateTokens counts non-ASCII text higher than the same length of ASCII', () => {
  assert.ok(estimateTokens('ação não é fácil, já disse') > estimateTokens('acao nao e facil, ja disse'));
});

// ---------- parsing ----------
test('parseFrontmatter reads folded text, inline lists, block lists and quotes', () => {
  const { fields, body } = parseFrontmatter([
    '---', 'name: "demo"', 'description: >', '  first line', '  second line', 'paths:', '  - "src/**/*.ts"', '  - lib/*.js',
    'tags: [a, "b"]', 'disable-model-invocation: true', '---', 'Body here', '',
  ].join('\n'));
  assert.equal(fields.name, 'demo');
  assert.equal(fields.description, 'first line second line');
  assert.deepEqual(fields.paths, ['src/**/*.ts', 'lib/*.js']);
  assert.deepEqual(fields.tags, ['a', 'b']);
  assert.equal(fields['disable-model-invocation'], 'true');
  assert.equal(body.trim(), 'Body here');
});

test('parseFrontmatter tolerates files without frontmatter', () => {
  assert.deepEqual(parseFrontmatter('# Title\n').fields, {});
});

test('findImports skips code, emails and mentions', () => {
  const text = 'See @docs/a.md and @~/notes.md.\nMail me@example.com, ping @alice.\n`@not/this.md`\n```\n@nor/this.md\n```\n(@./c.md)';
  assert.deepEqual(findImports(text), ['docs/a.md', '~/notes.md', './c.md']);
});

test('projectKey replaces every non-alphanumeric character with a dash', () => {
  assert.equal(projectKey('/home/dev/my.app'), '-home-dev-my-app');
});

test('pathHint maps language words in a rule path to a glob', () => {
  assert.equal(pathHint('/x/rules/typescript-style.md'), '**/*.{ts,tsx}');
  assert.equal(pathHint('/x/rules/python-scripts.md'), '**/*.py');
  assert.equal(pathHint('/x/rules/git-workflow.md'), null);
});

test('findDuplicates ignores short lines and fenced code', () => {
  const files = [
    { path: 'a', text: '- Never commit secrets, tokens or .env files.\nshort\n```\nconst repeatedCodeLine = computeSomething(1);\n```' },
    { path: 'b', text: '* never commit secrets, tokens or .env files.\nshort\n```\nconst repeatedCodeLine = computeSomething(1);\n```' },
  ];
  const dups = findDuplicates(files);
  assert.equal(dups.length, 1);
  assert.equal(dups[0].first, 'a');
  assert.equal(dups[0].again, 'b');
});

test('listingCap keeps everything under budget and drops descriptions over it', () => {
  const entry = (name, tokens) => ({ name, tokens });
  const under = listingCap('claude', [entry('a', 500), entry('b', 400)], 200000);
  assert.equal(under.droppedDescriptions, 0);
  assert.equal(under.loadedTokens, 900);
  const over = listingCap('claude', Array.from({ length: 30 }, (_, i) => entry(`s${i}`, 150)), 200000);
  assert.ok(over.droppedDescriptions > 0);
  assert.ok(over.loadedTokens < over.requestedTokens);
  assert.equal(listingCap('codex', [entry('a', 5000)], 200000).loadedTokens, 5000);
});

// ---------- discovery on the sample fixture ----------
test('discoverClaude finds every kind of always-loaded source in the sample', () => {
  withSample((s) => {
    const found = discoverClaude({ home: s.home, project: s.project, stopAt: s.root });
    const kinds = (k) => found.items.filter((i) => i.kind === k);
    assert.equal(kinds('memory').length, 3, 'user CLAUDE.md, project CLAUDE.md, CLAUDE.local.md');
    assert.equal(kinds('import').length, 1);
    assert.ok(kinds('import')[0].path.endsWith(join('docs', 'architecture.md')));
    assert.equal(kinds('rule').length, 3);
    assert.equal(kinds('rule-conditional').length, 1);
    assert.equal(kinds('skill-hidden').length, 1);
    assert.equal(kinds('skill').length, 32);
    assert.equal(kinds('command').length, 1);
    assert.equal(kinds('agent').length, 3);
    const memory = kinds('auto-memory')[0];
    assert.equal(memory.truncated, true);
    assert.equal(memory.text.split('\n').length, 200);
    assert.deepEqual(found.plugins, [{ id: 'bigkit@demo-market', found: true }, { id: 'ghost-plugin@demo-market', found: false }]);
    assert.deepEqual(found.mcp.map((m) => m.name), ['postgres', 'sentry', 'github', 'browser']);
  });
});

test('discoverCodex finds the AGENTS.md chain and config.toml MCP servers', () => {
  withSample((s) => {
    const found = discoverCodex({ home: s.home, project: s.project, stopAt: s.root });
    assert.equal(found.items.filter((i) => i.kind === 'agents-md').length, 2);
    assert.deepEqual(found.mcp.map((m) => m.name), ['docs']);
  });
});

test('displayPath hides the home folder and the project location', () => {
  const ctx = { home: '/home/dev', project: '/home/dev/code/app' };
  assert.equal(displayPath('/home/dev/.claude/CLAUDE.md', ctx), '~/.claude/CLAUDE.md');
  assert.equal(displayPath('/home/dev/code/app/CLAUDE.md', ctx), './CLAUDE.md');
  assert.equal(displayPath('/home/dev/.claude/projects/-home-dev-code-app/memory/MEMORY.md', ctx), '~/.claude/projects/<project-key>/memory/MEMORY.md');
});

// ---------- report ----------
test('the sample report ranks offenders and makes the expected suggestions', () => {
  const { report, text, root } = sampleReport();
  const claude = report.hosts.find((h) => h.host === 'claude');
  assert.ok(claude.totalTokens > 0);
  const sorted = [...claude.rows].map((r) => r.tokens);
  assert.deepEqual(sorted, [...sorted].sort((a, b) => b - a));
  const targets = claude.findings.map((f) => `${f.severity} ${f.target}`).join('\n');
  assert.match(targets, /high skill listing/);
  assert.match(targets, /medium \.\/docs\/architecture\.md/);
  assert.match(targets, /typescript-style\.md/);
  assert.match(targets, /python-scripts\.md/);
  assert.match(targets, /MEMORY\.md/);
  assert.match(targets, /info plugins/);
  assert.ok(!targets.includes('api-handlers.md'), 'a rule with paths is not flagged');
  assert.ok(!text.includes(root), 'report never prints absolute temp or home paths');
});

test('the conditional rule is reported as on-demand, not in the total', () => {
  const { report } = sampleReport(['--host', 'claude']);
  assert.equal(report.hosts.length, 1);
  assert.equal(report.hosts[0].onDemand.conditionalRules.length, 1);
  assert.ok(!report.hosts[0].rows.some((r) => r.source.includes('api-handlers')));
});

test('a 1M-token window raises the listing budget so nothing is dropped', () => {
  const { report } = sampleReport(['--host', 'claude', '--context-window', '1000000']);
  assert.equal(report.hosts[0].listingCap.droppedDescriptions, 0);
  assert.ok(!report.hosts[0].findings.some((f) => f.target === 'skill listing'));
});

// ---------- CLI ----------
function cli(args) {
  return spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8' });
}

test('CLI: --help exits 0, bad flags exit 2', () => {
  assert.equal(cli(['--help']).status, 0);
  assert.match(cli(['--help']).stdout, /Reads files only/);
  assert.equal(cli(['--nope']).status, 2);
  assert.equal(cli(['--host', 'vim']).status, 2);
  assert.equal(cli(['--top', '0']).status, 2);
  assert.equal(cli(['--project', '/definitely/not/here']).status, 2);
});

test('CLI: --json is valid JSON and --max-tokens sets exit code 1 when exceeded', () => {
  withSample((s) => {
    const base = ['--home', s.home, '--project', s.project, '--stop-at', s.root];
    const json = cli([...base, '--json']);
    assert.equal(json.status, 0);
    assert.equal(JSON.parse(json.stdout).hosts.length, 2);
    assert.equal(cli([...base, '--max-tokens', '100']).status, 1);
    assert.equal(cli([...base, '--max-tokens', '10000000']).status, 0);
  });
});

// ---------- read-only guarantee ----------
test('scripts contain no file-writing, process-spawning or network APIs', () => {
  const banned = /\b(writeFile|appendFile|mkdir|rmSync|rmdir|unlink|rename|copyFile|cpSync|createWriteStream|chmod|chown|truncate|symlink|spawn|exec|fork|fetch|http|https|net|dgram)\b/;
  for (const f of readdirSync(SCRIPTS)) {
    const code = readFileSync(join(SCRIPTS, f), 'utf8').replace(/^\s*\/\/.*$/gm, '');
    const hit = code.match(banned);
    assert.equal(hit, null, `${f} uses ${hit?.[0]}`);
  }
});

test('running the audit leaves every fixture file byte-for-byte unchanged', () => {
  withSample((s) => {
    const snapshot = () => {
      const out = [];
      const walk = (d) => {
        for (const e of readdirSync(d).sort()) {
          const p = join(d, e);
          const st = statSync(p);
          if (st.isDirectory()) walk(p);
          else out.push(`${p} ${st.mtimeMs} ${createHash('sha256').update(readFileSync(p)).digest('hex')}`);
        }
      };
      walk(s.root);
      return out.join('\n');
    };
    const before = snapshot();
    audit(parseArgs(['--home', s.home, '--project', s.project, '--stop-at', s.root]));
    assert.equal(snapshot(), before);
  });
});

// ---------- regressions from code review ----------
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';

function tempTree(files) {
  const root = mkdtempSync(join(tmpdir(), 'context-audit-unit-'));
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, rel)), { recursive: true });
    writeFileSync(join(root, rel), text);
  }
  return { root, cleanup: () => rmSync(root, { recursive: true, force: true }) };
}

test('parseFrontmatter reads list items at column 0', () => {
  const { fields } = parseFrontmatter('---\npaths:\n- "src/**/*.ts"\n- lib/*.js\n---\n');
  assert.deepEqual(fields.paths, ['src/**/*.ts', 'lib/*.js']);
});

test('Codex MCP sub-tables are not counted as servers', () => {
  const t = tempTree({
    'home/.codex/config.toml': '[mcp_servers.docs]\ncommand = "x"\n[mcp_servers.docs.env]\nKEY = "secret"\n[mcp_servers."my server"]\ncommand = "y"\n',
    'project/README.md': '#\n',
  });
  try {
    const found = discoverCodex({ home: join(t.root, 'home'), project: join(t.root, 'project'), stopAt: t.root });
    assert.deepEqual(found.mcp.map((m) => m.name), ['docs', 'my server']);
    assert.ok(!JSON.stringify(found.mcp).includes(t.root), 'no absolute paths in MCP entries');
  } finally { t.cleanup(); }
});

test('a file first reached at the last hop is expanded again when a shorter route exists', () => {
  const t = tempTree({
    'project/CLAUDE.md': '@a.md @e.md\n',
    'project/a.md': '@b.md\n', 'project/b.md': '@c.md\n', 'project/c.md': '@e.md\n',
    'project/e.md': '@f.md\n', 'project/f.md': 'leaf\n', 'home/.claude/x': '',
  });
  try {
    const found = discoverClaude({ home: join(t.root, 'home'), project: join(t.root, 'project'), stopAt: t.root });
    const names = found.items.filter((i) => i.kind === 'import').map((i) => i.path.split(/[\\/]/).pop()).sort();
    assert.deepEqual(names, ['a.md', 'b.md', 'c.md', 'e.md', 'f.md']);
  } finally { t.cleanup(); }
});

test('rule path hints ignore the folders above the rules root', () => {
  const t = tempTree({ 'node-api/.claude/rules/commits.md': '# Commits\n', 'home/.claude/x': '' });
  try {
    const found = discoverClaude({ home: join(t.root, 'home'), project: join(t.root, 'node-api'), stopAt: t.root });
    const rule = found.items.find((i) => i.kind === 'rule');
    assert.equal(pathHint(rule.rulePath), null);
  } finally { t.cleanup(); }
});

test('displayPath masks other users\' home folders', () => {
  const ctx = { home: '/home/dev', project: '/home/dev/app' };
  assert.equal(displayPath('/home/someone/notes.md', ctx), '<other-home>/notes.md');
});

test('duplicate findings never quote file content', () => {
  const { report } = sampleReport(['--host', 'claude']);
  const dup = report.hosts[0].findings.find((f) => /duplicated line/.test(f.message));
  assert.ok(dup);
  assert.ok(!/Never commit secrets/i.test(dup.message));
});
