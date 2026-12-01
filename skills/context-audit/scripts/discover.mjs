// Finds the files an agent host loads into context at session start.
// Read-only: this module only stats, lists and reads files. It never writes, moves or deletes.

import { existsSync, readFileSync, readdirSync, statSync, realpathSync } from 'node:fs';
import { join, dirname, resolve, relative, isAbsolute, sep, basename } from 'node:path';

export const LIMITS = Object.freeze({
  importMaxHops: 4, // Claude Code follows @imports up to four hops
  memoryMaxLines: 200, // auto memory: first 200 lines or 25 KB, whichever comes first
  memoryMaxBytes: 25 * 1024,
  skipFileBytes: 4 * 1024 * 1024, // Claude Code skips memory files over 4 MiB
  listingEntryMaxChars: 1536, // skill listing: description + when_to_use per entry
  maxDirEntries: 5000, // safety cap when walking folders
  maxLineChars: 2000, // longer lines are skipped by line-level parsing (keeps every regex linear)
});

// ---------- small file helpers ----------
// Files over the size cap are not read; discovery collects them so the report can say so.
let skippedSink = null;

export function readText(path) {
  try {
    const st = statSync(path);
    if (!st.isFile()) return null;
    if (st.size > LIMITS.skipFileBytes) {
      if (skippedSink) skippedSink.push({ path, bytes: st.size });
      return null;
    }
    return readFileSync(path, 'utf8');
  } catch {
    return null;
  }
}

function collectSkipped(fn) {
  skippedSink = [];
  try {
    const result = fn();
    return { ...result, skipped: skippedSink };
  } finally {
    skippedSink = null;
  }
}

// Names come from user config files: strip control and invisible characters, cap the length.
export function cleanName(name) {
  const text = String(name).replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, '');
  return text.length > 80 ? `${text.slice(0, 77)}...` : text;
}

function isDir(path) {
  try { return statSync(path).isDirectory(); } catch { return false; }
}

function listDir(path) {
  try { return readdirSync(path).sort(); } catch { return []; }
}

// Recursive *.md walk with loop protection (symlinked folders) and an entry cap.
export function walkMarkdown(root, seen = new Set(), out = []) {
  if (!isDir(root)) return out;
  let real;
  try { real = realpathSync(root); } catch { return out; }
  if (seen.has(real) || out.length > LIMITS.maxDirEntries) return out;
  seen.add(real);
  for (const entry of listDir(root)) {
    if (entry === 'node_modules' || entry === '.git') continue;
    const p = join(root, entry);
    if (isDir(p)) walkMarkdown(p, seen, out);
    else if (entry.endsWith('.md')) out.push(p);
  }
  return out;
}

// ---------- frontmatter ----------
// Minimal YAML reader for SKILL.md / agent / rule frontmatter: scalars, folded and literal
// blocks, quoted strings, inline lists and "- item" lists. Enough for the fields we need.
export function parseFrontmatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { fields: {}, body: text };
  const fields = {};
  let key = null;
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (kv) {
      key = kv[1];
      const raw = kv[2].trim();
      if (/^\[.*\]$/.test(raw)) fields[key] = raw.slice(1, -1).split(',').map(unquote).filter(Boolean);
      else if (/^[>|][-+]?$/.test(raw) || raw === '') fields[key] = '';
      else fields[key] = unquote(raw);
      continue;
    }
    if (!key) continue;
    const item = line.match(/^\s*-\s+(.*)$/);
    if (item && (fields[key] === '' || Array.isArray(fields[key]))) {
      fields[key] = Array.isArray(fields[key]) ? [...fields[key], unquote(item[1])] : [unquote(item[1])];
    } else if (/^\s+\S/.test(line) && typeof fields[key] === 'string') {
      fields[key] = (fields[key] ? `${fields[key]} ` : '') + line.trim();
    }
  }
  return { fields, body: text.slice(m[0].length) };
}

function unquote(s) {
  return s.trim().replace(/^(["'])(.*)\1$/, '$2');
}

// ---------- code fences ----------
// Splits text into prose lines and fenced-code lines by walking lines once. Line-based on
// purpose: a lazy multi-line regex over a hostile file can go quadratic.
export function splitFences(text) {
  const prose = [];
  const code = [];
  let inFence = false;
  for (const line of text.split('\n')) {
    if (line.trimStart().startsWith("```")) { inFence = !inFence; code.push(line); continue; }
    (inFence ? code : prose).push(line);
  }
  return { prose, code };
}

// ---------- @imports ----------
// "@path" tokens outside code spans and fenced blocks, as Claude Code resolves them.
export function findImports(text) {
  const found = [];
  for (const raw of splitFences(text).prose) {
    if (raw.length > LIMITS.maxLineChars) continue;
    const line = raw.replace(/`[^`]*`/g, '');
    for (const m of line.matchAll(/(?:^|[\s(])@([A-Za-z0-9_.~/-]+)/g)) {
      const target = m[1].replace(/[.]+$/, '');
      if (!/[./]/.test(target)) continue; // @mentions
      found.push(target);
    }
  }
  return [...new Set(found)];
}

function resolveImport(target, fromFile, home) {
  if (target.startsWith('~/')) return join(home, target.slice(2));
  if (isAbsolute(target)) return target;
  return resolve(dirname(fromFile), target);
}

// Adds a memory file and everything it imports (up to LIMITS.importMaxHops).
// `seen` maps a real path to the shallowest hop it was reached at, so a file first met deep in
// the chain is expanded again when a shorter route to it turns up.
function addWithImports(items, seen, file, meta, home, hop = 0, via = null) {
  let real;
  try { real = realpathSync(file); } catch { return; }
  if (seen.has(real) && seen.get(real) <= hop) return;
  const text = readText(file);
  if (text === null) return;
  if (!seen.has(real)) items.push({ ...meta, kind: via ? 'import' : meta.kind, path: file, via, text });
  seen.set(real, hop);
  if (hop >= LIMITS.importMaxHops) return;
  for (const target of findImports(text)) {
    addWithImports(items, seen, resolveImport(target, file, home), { ...meta, kind: 'import' }, home, hop + 1, file);
  }
}

// ---------- Claude Code ----------
export function projectKey(absPath) {
  return absPath.replace(/[^A-Za-z0-9]/g, '-');
}

function ancestors(project, stopAt) {
  const dirs = [];
  let dir = resolve(project);
  const stop = stopAt ? resolve(stopAt) : null;
  for (;;) {
    dirs.unshift(dir);
    if (stop && dir === stop) break;
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return dirs; // root first, project last
}

function skillEntry(file, origin, home) {
  const text = readText(file);
  if (text === null) return null;
  const { fields } = parseFrontmatter(text);
  if (String(fields['disable-model-invocation']) === 'true') {
    return { kind: 'skill-hidden', origin, path: file, name: fields.name ?? basename(dirname(file)), text: '' };
  }
  const name = fields.name ?? basename(dirname(file));
  const desc = [fields.description, fields.when_to_use].filter(Boolean).join(' ');
  return { kind: 'skill', origin, path: file, name, descChars: desc.length, text: `${name}: ${desc.slice(0, LIMITS.listingEntryMaxChars)}` };
}

function descriptionEntry(file, kind, origin) {
  const text = readText(file);
  if (text === null) return null;
  const { fields, body } = parseFrontmatter(text);
  const name = fields.name ?? basename(file, '.md');
  const desc = fields.description || (body.split('\n').find((l) => l.trim()) ?? '').trim();
  return { kind, origin, path: file, name, descChars: desc.length, text: `${name}: ${desc.slice(0, LIMITS.listingEntryMaxChars)}` };
}

function readJson(path) {
  const text = readText(path);
  if (text === null) return null;
  try { return JSON.parse(text); } catch { return null; }
}

// Enabled plugins: settings files map "plugin@marketplace" -> true/false; later files win.
function enabledPlugins(home, project) {
  const enabled = {};
  for (const f of [join(home, '.claude', 'settings.json'), join(project, '.claude', 'settings.json'), join(project, '.claude', 'settings.local.json')]) {
    const s = readJson(f);
    if (s && s.enabledPlugins && typeof s.enabledPlugins === 'object') Object.assign(enabled, s.enabledPlugins);
  }
  return Object.entries(enabled).filter(([, on]) => on === true).map(([id]) => id);
}

function pluginRoot(home, id) {
  const installed = readJson(join(home, '.claude', 'plugins', 'installed_plugins.json'));
  const records = installed?.plugins?.[id];
  const record = Array.isArray(records) ? records[0] : records;
  if (record?.installPath && isDir(record.installPath)) return record.installPath;
  const [name, market] = id.split('@');
  if (record?.version) {
    const derived = join(home, '.claude', 'plugins', 'cache', market ?? '', name, record.version);
    if (isDir(derived)) return derived;
  }
  return null;
}

function collectListings(items, root, origin, home) {
  for (const dir of listDir(join(root, 'skills'))) {
    const f = join(root, 'skills', dir, 'SKILL.md');
    if (existsSync(f)) { const e = skillEntry(f, origin, home); if (e) items.push(e); }
  }
  for (const f of walkMarkdown(join(root, 'commands'))) {
    const e = descriptionEntry(f, 'command', origin); if (e) items.push(e);
  }
  for (const f of listDir(join(root, 'agents')).filter((n) => n.endsWith('.md'))) {
    const e = descriptionEntry(join(root, 'agents', f), 'agent', origin); if (e) items.push(e);
  }
}

function mcpServers(home, project) {
  const servers = [];
  const add = (obj, source) => {
    if (obj && typeof obj === 'object') for (const name of Object.keys(obj)) servers.push({ name: cleanName(name), source });
  };
  add(readJson(join(project, '.mcp.json'))?.mcpServers, './.mcp.json');
  const userConfig = readJson(join(home, '.claude.json'));
  add(userConfig?.mcpServers, '~/.claude.json');
  add(userConfig?.projects?.[project]?.mcpServers, '~/.claude.json (this project)');
  return servers;
}

function gitRoot(project, stopAt) {
  for (const dir of ancestors(project, stopAt).reverse()) if (existsSync(join(dir, '.git'))) return dir;
  return project;
}

export function discoverClaude(ctx) {
  return collectSkipped(() => discoverClaudeFiles(ctx));
}

function discoverClaudeFiles({ home, project, stopAt }) {
  const items = [];
  const seen = new Map();
  addWithImports(items, seen, join(home, '.claude', 'CLAUDE.md'), { kind: 'memory', origin: 'user' }, home);
  for (const dir of ancestors(project, stopAt)) {
    const names = dir === project ? ['CLAUDE.md', join('.claude', 'CLAUDE.md'), 'CLAUDE.local.md'] : ['CLAUDE.md', 'CLAUDE.local.md'];
    for (const n of names) addWithImports(items, seen, join(dir, n), { kind: 'memory', origin: dir === project ? 'project' : 'parent' }, home);
  }
  for (const [root, origin] of [[join(home, '.claude', 'rules'), 'user'], [join(project, '.claude', 'rules'), 'project']]) {
    for (const f of walkMarkdown(root)) {
      const text = readText(f);
      if (text === null) continue;
      const { fields } = parseFrontmatter(text);
      const conditional = fields.paths !== undefined && fields.paths !== '';
      items.push({ kind: conditional ? 'rule-conditional' : 'rule', origin, path: f, rulePath: relative(root, f), text, paths: fields.paths });
    }
  }
  // Auto memory is keyed by the repository root (shared by every subfolder and worktree).
  const memoryFile = join(home, '.claude', 'projects', projectKey(gitRoot(resolve(project), stopAt)), 'memory', 'MEMORY.md');
  const memory = readText(memoryFile);
  if (memory !== null) {
    const lines = memory.split('\n');
    let loaded = lines.slice(0, LIMITS.memoryMaxLines).join('\n');
    if (Buffer.byteLength(loaded) > LIMITS.memoryMaxBytes) loaded = Buffer.from(loaded).subarray(0, LIMITS.memoryMaxBytes).toString('utf8');
    items.push({ kind: 'auto-memory', origin: 'user', path: memoryFile, text: loaded, totalLines: lines.length, truncated: loaded.length < memory.length });
  }
  collectListings(items, join(home, '.claude'), 'user', home);
  collectListings(items, join(project, '.claude'), 'project', home);
  const plugins = [];
  for (const id of enabledPlugins(home, project)) {
    const root = pluginRoot(home, id);
    plugins.push({ id, found: Boolean(root) });
    if (root) collectListings(items, root, `plugin ${id}`, home);
  }
  return { host: 'claude', items, mcp: mcpServers(home, project), plugins };
}

// ---------- OpenAI Codex ----------
export function discoverCodex(ctx) {
  return collectSkipped(() => discoverCodexFiles(ctx));
}

function discoverCodexFiles({ home, project, stopAt, codexHome }) {
  const items = [];
  const cHome = codexHome ?? join(home, '.codex');
  const pick = (dir) => ['AGENTS.override.md', 'AGENTS.md'].map((n) => join(dir, n)).find((p) => existsSync(p));
  const global = pick(cHome);
  if (global) items.push({ kind: 'agents-md', origin: 'user', path: global, text: readText(global) ?? '' });
  const top = gitRoot(project, stopAt);
  for (const dir of ancestors(project, top)) {
    const f = pick(dir);
    if (f) items.push({ kind: 'agents-md', origin: 'project', path: f, text: readText(f) ?? '' });
  }
  for (const [root, origin] of [[cHome, 'user'], [join(home, '.agents'), 'user'], [join(project, '.agents'), 'project'], [join(project, '.codex'), 'project']]) {
    for (const dir of listDir(join(root, 'skills'))) {
      const f = join(root, 'skills', dir, 'SKILL.md');
      if (existsSync(f)) { const e = skillEntry(f, origin, home); if (e) items.push(e); }
    }
  }
  const names = new Set();
  const configPath = join(cHome, 'config.toml');
  for (const m of (readText(configPath) ?? '').matchAll(/^\[mcp_servers\.(?:"([^"\n]{1,200})"|([A-Za-z0-9_-]{1,200}))(?:\.[^\]\n]{1,200})?\]/gm)) names.add(m[1] ?? m[2]);
  const mcp = [...names].map((name) => ({ name: cleanName(name), source: 'codex config.toml' }));
  return { host: 'codex', items, mcp, plugins: [] };
}

// Paths in reports: ~ for home, ./ for the project, so output never leaks a username.
export function displayPath(path, { home, project }) {
  const p = resolve(path);
  const inside = (root) => { const r = relative(root, p); return r && !r.startsWith('..') && !isAbsolute(r) ? r : null; };
  const inHome = inside(resolve(home));
  const inProject = inside(resolve(project));
  if (inProject !== null && (inHome === null || inProject.length < inHome.length)) return `./${inProject.split(sep).join('/')}`;
  if (inHome !== null) {
    const key = projectKey(resolve(project));
    return `~/${inHome.split(sep).join('/')}`.replace(key, '<project-key>');
  }
  return p.replace(/^\/(Users|home)\/[^/]+/, '<other-home>');
}
