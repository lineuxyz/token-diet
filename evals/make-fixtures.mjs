#!/usr/bin/env node
// Regenerates the large, synthetic fixtures used by the agentic benchmark cases.
// Deterministic (seeded PRNG), so the committed files can be reproduced byte for byte.
//   node evals/make-fixtures.mjs

import { mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const FIXTURES = join(dirname(fileURLToPath(import.meta.url)), 'fixtures');

// mulberry32: tiny seeded PRNG so every run produces the same files.
function prng(seed) {
  let a = seed;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function write(rel, text) {
  const p = join(FIXTURES, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, text);
}

// ---------- log-triage: a 540-line service log with one root cause buried in noise ----------
// Small enough that a whole-file read is allowed by the host, big enough that it is wasteful.
function makeLog() {
  const rand = prng(42);
  const pick = (xs) => xs[Math.floor(rand() * xs.length)];
  const routes = ['/api/orders', '/api/cart', '/api/products', '/api/users/me', '/api/search', '/healthz'];
  const lines = [];
  let t = Date.parse('2026-11-29T22:00:00.000Z');
  const ts = () => new Date(t).toISOString();
  const rootCauseAt = 331; // first pool error; no 503 appears before it
  for (let i = 0; i < 540; i++) {
    t += 400 + Math.floor(rand() * 900);
    const req = `req=${(rand() * 1e9).toString(36).slice(0, 7)}`;
    if (i === 70 || i === 74 || i === 200) {
      lines.push(`${ts()} ERROR mailer: SMTP timeout sending receipt, will retry (attempt 1/5) ${req}`);
    } else if (i % 3 === 0 && i !== rootCauseAt && i !== rootCauseAt - 40) {
      lines.push(`${ts()} WARN config: key "cache.ttl" is deprecated, use "cache.ttlSeconds" ${req}`);
    } else if (i === rootCauseAt - 40) {
      lines.push(`${ts()} INFO deploy: worker pool resized from 8 to 32 workers (release 4.18.2)`);
    } else if (i >= rootCauseAt && i < rootCauseAt + 60 && i % 2 === 0) {
      lines.push(`${ts()} ERROR db.pool: connection pool exhausted (max=20, in_use=20, waiting=${20 + (i - rootCauseAt)}) ${req}`);
    } else if (i > rootCauseAt && rand() < 0.5) {
      lines.push(`${ts()} ERROR http: 503 upstream timeout after 30000ms ${pick(routes)} ${req}`);
    } else {
      lines.push(`${ts()} INFO http: ${pick(['GET', 'GET', 'GET', 'POST'])} ${pick(routes)} 200 ${Math.floor(rand() * 180) + 4}ms ${req}`);
    }
  }
  lines.push(`${ts()} FATAL process: health check failed 5 times in a row, exiting with code 1`);
  write('log-triage/app.log', lines.join('\n') + '\n');
  write('log-triage/README.md', '# checkout-service\n\nNode service behind the load balancer. Logs go to `app.log`.\n');
}

// ---------- noisy-tests: node:test suite, 400 passing tests, 2 failing ----------
function makeTests() {
  write('noisy-tests/package.json', JSON.stringify({ name: 'pricing-utils', version: '1.0.0', type: 'module', scripts: { test: 'node --test' } }, null, 2) + '\n');
  write('noisy-tests/src/format.mjs', [
    'export function formatCurrency(cents) {',
    '  // Bug: drops the trailing zero (1050 -> "10.5").',
    '  return String(cents / 100);',
    '}',
    '',
    'export function isoWeek(date) {',
    '  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));',
    '  const day = d.getUTCDay() || 7;',
    '  d.setUTCDate(d.getUTCDate() + 4 - day);',
    '  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));',
    '  return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);',
    '}',
    '',
    'export function slugify(s) {',
    "  return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');",
    '}',
    '',
  ].join('\n'));
  const many = (prefix, n, body) => Array.from({ length: n }, (_, i) => `test('${prefix} case ${i + 1}', () => {\n  console.log('debug: ${prefix} input #${i + 1} normalized and checked against fixture table');\n${body(i)}\n});`).join('\n\n');
  write('noisy-tests/test/slugify.test.mjs', [
    "import { test } from 'node:test';", "import assert from 'node:assert/strict';", "import { slugify } from '../src/format.mjs';", '',
    many('slugify keeps ascii words', 200, (i) => `  assert.equal(slugify('Item ${i} Name'), 'item-${i}-name');`),
  ].join('\n') + '\n');
  write('noisy-tests/test/format.test.mjs', [
    "import { test } from 'node:test';", "import assert from 'node:assert/strict';", "import { formatCurrency, isoWeek } from '../src/format.mjs';", '',
    many('isoWeek mid-year', 199, (i) => `  assert.equal(typeof isoWeek(new Date(Date.UTC(2026, 5, ${(i % 28) + 1}))), 'number');`),
    '',
    "test('formatCurrency keeps two decimals', () => {\n  assert.equal(formatCurrency(1050), '10.50');\n});",
    '',
    "test('isoWeek of 2027-01-01 is week 53 of 2026', () => {\n  assert.equal(isoWeek(new Date(Date.UTC(2027, 0, 1))), 1);\n});",
  ].join('\n') + '\n');
}

// ---------- lockfile: a 1,200-package package-lock.json with two versions of "ms" ----------
function makeLockfile() {
  const rand = prng(7);
  const words = ['core', 'utils', 'parser', 'stream', 'cache', 'http', 'path', 'config', 'logger', 'retry', 'queue', 'crypto', 'events', 'glob', 'color', 'date', 'fs', 'json', 'url', 'zip'];
  const names = [];
  for (let i = 0; names.length < 1200; i++) {
    const n = `${words[i % words.length]}-${words[Math.floor(i / words.length) % words.length]}-${i}`;
    names.push(n);
  }
  const packages = { '': { name: 'storefront', version: '3.2.0', dependencies: { express: '^4.21.0', debug: '^4.3.7' } } };
  const integrity = () => `sha512-${Buffer.from(Array.from({ length: 48 }, () => Math.floor(rand() * 256))).toString('base64')}`;
  const entry = (name, version, deps) => ({
    version,
    resolved: `https://registry.npmjs.org/${name}/-/${name.split('/').pop()}-${version}.tgz`,
    integrity: integrity(),
    license: 'MIT',
    ...(deps ? { dependencies: deps } : {}),
  });
  for (const n of names) {
    const deps = rand() < 0.4 ? { [names[Math.floor(rand() * names.length)]]: `^${1 + Math.floor(rand() * 4)}.0.0` } : null;
    packages[`node_modules/${n}`] = entry(n, `${1 + Math.floor(rand() * 4)}.${Math.floor(rand() * 20)}.${Math.floor(rand() * 10)}`, deps);
  }
  packages['node_modules/express'] = entry('express', '4.21.2', { send: '0.19.0', debug: '2.6.9' });
  packages['node_modules/debug'] = entry('debug', '4.3.7', { ms: '^2.1.3' });
  packages['node_modules/ms'] = entry('ms', '2.1.3');
  packages['node_modules/send'] = entry('send', '0.19.0', { ms: '2.0.0' });
  packages['node_modules/send/node_modules/ms'] = entry('ms', '2.0.0');
  packages['node_modules/express/node_modules/debug'] = entry('debug', '2.6.9', { ms: '2.0.0' });
  packages['node_modules/express/node_modules/ms'] = entry('ms', '2.0.0');
  const sorted = Object.fromEntries(Object.entries(packages).sort(([a], [b]) => a.localeCompare(b)));
  write('lockfile/package-lock.json', JSON.stringify({ name: 'storefront', version: '3.2.0', lockfileVersion: 3, requires: true, packages: sorted }, null, 2) + '\n');
  write('lockfile/package.json', JSON.stringify({ name: 'storefront', version: '3.2.0', dependencies: { express: '^4.21.0', debug: '^4.3.7' } }, null, 2) + '\n');
}

// ---------- big-source: a 1,000-line Express routes file; one value to find ----------
function makeSource() {
  const resources = ['orders', 'carts', 'products', 'users', 'invoices', 'coupons', 'reviews', 'shipments', 'refunds', 'webhooks', 'reports', 'teams', 'addresses', 'payments', 'subscriptions', 'warehouses', 'suppliers', 'categories'];
  const out = [
    "import express from 'express';",
    "import rateLimit from 'express-rate-limit';",
    "import { requireAuth, requireRole } from './auth.js';",
    "import * as db from './db.js';",
    '',
    'export const router = express.Router();',
    '',
    '// General API limit, applied to every route below.',
    'const apiLimiter = rateLimit({ windowMs: 60 * 1000, max: 300, standardHeaders: true });',
    'router.use(apiLimiter);',
    '',
  ];
  for (const r of resources) {
    const one = r.slice(0, -1);
    for (const [verb, path, body] of [
      ['get', `/api/${r}`, `const rows = await db.${r}.list({ tenantId: req.tenant.id, limit: Math.min(Number(req.query.limit) || 50, 200) });
    res.json({ items: rows });`],
      ['get', `/api/${r}/:id`, `const row = await db.${r}.get(req.params.id, req.tenant.id);
    if (!row) return res.status(404).json({ error: '${one} not found' });
    res.json(row);`],
      ['post', `/api/${r}`, `const created = await db.${r}.create({ ...req.body, tenantId: req.tenant.id });
    res.status(201).json(created);`],
      ['put', `/api/${r}/:id`, `const updated = await db.${r}.update(req.params.id, req.tenant.id, req.body);
    if (!updated) return res.status(404).json({ error: '${one} not found' });
    res.json(updated);`],
      ['delete', `/api/${r}/:id`, `const removed = await db.${r}.remove(req.params.id, req.tenant.id);
    if (!removed) return res.status(404).json({ error: '${one} not found' });
    res.status(204).end();`],
    ]) {
      const guard = verb === 'delete' ? "requireAuth, requireRole('admin'), " : 'requireAuth, ';
      out.push(`router.${verb}('${path}', ${guard}async (req, res, next) => {`, '  try {', `    ${body}`, '  } catch (err) {', `    req.log.error({ err, route: '${verb.toUpperCase()} ${path}' }, '${one} handler failed');`, '    next(err);', '  }', '});', '');
    }
    if (r === 'products') {
      out.push('// Search is expensive; keep it cheap for anonymous users.', 'const searchLimiter = rateLimit({ windowMs: 60 * 1000, max: 30 });', "router.get('/api/search', searchLimiter, async (req, res) => {", "  res.json(await db.products.search(String(req.query.q ?? ''), { limit: 20 }));", '});', '');
    }
    if (r === 'users') {
      out.push(
        '// Brute-force protection for credentials. Counted per IP and email.',
        'const loginLimiter = rateLimit({',
        '  windowMs: 15 * 60 * 1000,',
        '  max: 5,',
        '  keyGenerator: (req) => `${req.ip}:${String(req.body?.email ?? \'\').toLowerCase()}`,',
        "  message: { error: 'Too many login attempts, try again in 15 minutes' },",
        '});',
        '',
        "router.post('/api/login', loginLimiter, async (req, res, next) => {",
        '  try {',
        '    const session = await db.users.login(req.body.email, req.body.password);',
        "    if (!session) return res.status(401).json({ error: 'invalid credentials' });",
        '    res.json(session);',
        '  } catch (err) {',
        '    next(err);',
        '  }',
        '});',
        '',
      );
    }
  }
  write('big-source/src/routes.js', out.join('\n'));
  write('big-source/package.json', JSON.stringify({ name: 'shop-api', version: '2.4.0', type: 'module', dependencies: { express: '^4.21.0', 'express-rate-limit': '^7.4.0' } }, null, 2) + '\n');
}

makeLog();
makeTests();
makeLockfile();
makeSource();
console.log('fixtures written to evals/fixtures');
