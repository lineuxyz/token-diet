// Hostile-input and detector tests. Run: node --test tests/*.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { estimateTokens } from '../skills/context-audit/scripts/estimate.mjs';
import { parseFrontmatter, findImports } from '../skills/context-audit/scripts/discover.mjs';
import { findDuplicates } from '../skills/context-audit/scripts/analyze.mjs';
import { audit, parseArgs } from '../skills/context-audit/scripts/context-audit.mjs';
import { SECRET_PATTERNS } from './validate.mjs';

const MB = 1024 * 1024;
const LIMIT_MS = 2000;
const hostile = [
  'a'.repeat(MB),
  '@'.repeat(MB),
  '`'.repeat(MB),
  '```\n'.repeat(MB / 4),
  `@${'a.'.repeat(MB / 2)}`,
  '- [x] repeated rule line that is long enough to count\n'.repeat(MB / 55),
  `---\n${'k: v\n'.repeat(MB / 5)}`,
  '[mcp_servers."'.repeat(MB / 15),
];

function timed(fn) {
  const start = process.hrtime.bigint();
  fn();
  return Number(process.hrtime.bigint() - start) / 1e6;
}

test('parsers stay under 2 s on 1 MB hostile inputs', () => {
  for (const text of hostile) {
    const ms = timed(() => {
      estimateTokens(text);
      parseFrontmatter(text);
      findImports(text);
      findDuplicates([{ path: 'a', text }, { path: 'b', text }]);
    });
    assert.ok(ms < LIMIT_MS, `took ${ms.toFixed(0)} ms on input starting ${JSON.stringify(text.slice(0, 20))}`);
  }
});

test('a full audit of a tree full of hostile files stays under 2 s each', () => {
  const root = mkdtempSync(join(tmpdir(), 'context-audit-hostile-'));
  try {
    for (const [i, text] of hostile.entries()) {
      const home = join(root, `h${i}`);
      const project = join(root, `p${i}`);
      mkdirSync(join(home, '.claude', 'rules'), { recursive: true });
      mkdirSync(join(home, '.codex'), { recursive: true });
      mkdirSync(project, { recursive: true });
      writeFileSync(join(project, 'CLAUDE.md'), text);
      writeFileSync(join(home, '.claude', 'rules', 'r.md'), text);
      writeFileSync(join(home, '.codex', 'config.toml'), text);
      writeFileSync(join(project, 'AGENTS.md'), text);
      const ms = timed(() => audit(parseArgs(['--home', home, '--project', project, '--stop-at', root])));
      assert.ok(ms < LIMIT_MS, `audit took ${ms.toFixed(0)} ms on hostile input #${i}`);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

// Samples are assembled at run time so this file does not trip the validator itself.
const join2 = (...parts) => parts.join('');
const detects = (s) => SECRET_PATTERNS.some((re) => re.test(s));

test('secret check (best-effort) catches common formats', () => {
  assert.ok(detects(join2('AKIA', 'IOSFODNN7EXAMPLE')), 'AWS access key id');
  assert.ok(detects(join2('gh', 'p_', 'a'.repeat(36))), 'GitHub token');
  assert.ok(detects(join2('sk-', 'ant-', 'b'.repeat(30))), 'Anthropic key');
  assert.ok(detects(join2('-----BEGIN ', 'RSA PRIVATE KEY-----')), 'private key block');
  assert.ok(detects(join2('STRIPE_', 'SECRET_KEY=', 'c'.repeat(24))), 'KEY=value with underscores');
  assert.ok(detects(join2('MY_APP_', 'API_KEY: "', 'd'.repeat(20), '"')), 'KEY: "value"');
  assert.ok(detects(join2('Authorization: ', 'Bearer ', 'e'.repeat(40))), 'Bearer token');
});

test('secret check does not flag ordinary prose and placeholders', () => {
  assert.ok(!detects('Set API_KEY in your environment before running.'));
  assert.ok(!detects('PASSWORD=changeme'));
  assert.ok(!detects('Bearer tokens are sent in the Authorization header.'));
});

test('secret check stays fast on 1 MB inputs', () => {
  for (const text of ['A'.repeat(MB), `Bearer ${'x'.repeat(MB)}`, `TOKEN=${'='.repeat(MB)}`]) {
    const ms = timed(() => detects(text));
    assert.ok(ms < LIMIT_MS, `secret scan took ${ms.toFixed(0)} ms`);
  }
});
