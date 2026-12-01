#!/usr/bin/env node
// Runs context-audit on the sample fixture in tests/fixtures/audit-sample and prints the report.
// The fixture is copied to a temp folder first, because Claude Code's auto-memory folder name
// is derived from the project's absolute path.
//   node tests/run-sample-audit.mjs [extra context-audit flags, e.g. --json]

import { cpSync, mkdtempSync, renameSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { audit, parseArgs, renderText } from '../skills/context-audit/scripts/context-audit.mjs';
import { projectKey } from '../skills/context-audit/scripts/discover.mjs';

const FIXTURE = resolve(dirname(fileURLToPath(import.meta.url)), 'fixtures', 'audit-sample');
const PLACEHOLDER = '__PROJECT_KEY__';

export function prepareSample() {
  const root = mkdtempSync(join(tmpdir(), 'context-audit-sample-'));
  cpSync(FIXTURE, root, { recursive: true });
  const project = join(root, 'project');
  const projects = join(root, 'home', '.claude', 'projects');
  renameSync(join(projects, PLACEHOLDER), join(projects, projectKey(project)));
  return { root, home: join(root, 'home'), project, cleanup: () => rmSync(root, { recursive: true, force: true }) };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const sample = prepareSample();
  try {
    const args = parseArgs(['--home', sample.home, '--project', sample.project, '--stop-at', sample.root, ...process.argv.slice(2)]);
    const report = audit(args);
    console.log(args.json ? JSON.stringify(report, null, 2) : renderText(report, args.top));
  } finally {
    sample.cleanup();
  }
}
