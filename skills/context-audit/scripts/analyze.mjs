// Turns discovered items into token totals, a ranked offender list and suggested cuts.
// Pure functions: no file access here.

import { estimateTokens } from './estimate.mjs';
import { LIMITS, splitFences } from './discover.mjs';

export const THRESHOLDS = Object.freeze({
  bigFileLines: 200, // Claude Code docs suggest keeping each CLAUDE.md under ~200 lines
  bigFileTokens: 2500,
  codeBlockLines: 20, // fenced examples longer than this belong in a reference file
  longDescriptionChars: 600, // what + when + trigger words fit in ~300-500 characters
  skillListingBudgetFraction: 0.01, // Claude Code: 1% of the context window
  agentListingWarnTokens: 15000, // Claude Code warns above this
  codexDocMaxBytes: 32 * 1024, // Codex project_doc_max_bytes default
  duplicateMinChars: 30,
  manyMcpServers: 5,
});

const TARGET_DESCRIPTION_CHARS = 400;
const ALWAYS = new Set(['memory', 'import', 'rule', 'auto-memory', 'agents-md']);
const LISTING = new Set(['skill', 'command']);

// Language and framework words in a rule's file name -> a suggested `paths` glob.
const PATH_HINTS = [
  [['typescript', 'ts'], '**/*.{ts,tsx}'], [['javascript', 'js', 'node'], '**/*.{js,jsx,mjs,cjs}'],
  [['react', 'nextjs', 'next'], '**/*.{jsx,tsx}'], [['vue', 'nuxt'], '**/*.vue'], [['python', 'py', 'django', 'fastapi'], '**/*.py'],
  [['go', 'golang'], '**/*.go'], [['rust'], '**/*.rs'], [['java', 'spring', 'springboot'], '**/*.java'], [['kotlin'], '**/*.{kt,kts}'],
  [['swift', 'swiftui', 'ios'], '**/*.swift'], [['ruby', 'rails'], '**/*.rb'], [['php', 'laravel'], '**/*.php'],
  [['csharp', 'dotnet', 'cs'], '**/*.cs'], [['cpp', 'c++'], '**/*.{c,cc,cpp,h,hpp}'], [['dart', 'flutter'], '**/*.dart'],
  [['sql', 'postgres', 'mysql', 'database', 'db'], '**/*.sql'], [['css', 'scss', 'tailwind'], '**/*.{css,scss}'],
  [['perl'], '**/*.{pl,pm}'], [['terraform'], '**/*.tf'], [['docker', 'dockerfile'], '**/Dockerfile*'],
];

export function pathHint(filePath) {
  const words = filePath.toLowerCase().split(/[\\/._\s-]+/);
  for (const [keys, glob] of PATH_HINTS) if (keys.some((k) => words.includes(k))) return glob;
  return null;
}

function fencedCode(text) {
  const { code } = splitFences(text);
  const body = code.filter((l) => !l.trimStart().startsWith('```'));
  return { lines: body.length, tokens: estimateTokens(code.join('\n')) };
}

function normalizeLine(line) {
  return line.trim().replace(/^([-*+>#]+|\d+\.)\s*/, '').replace(/\s+/g, ' ').toLowerCase();
}

// Lines of >= duplicateMinChars that appear more than once across always-loaded files.
export function findDuplicates(files) {
  const firstSeen = new Map();
  const dups = [];
  for (const f of files) {
    let inFence = false;
    for (const raw of f.text.split('\n')) {
      if (raw.trim().startsWith('```')) { inFence = !inFence; continue; }
      if (raw.length > LIMITS.maxLineChars) continue;
      const line = normalizeLine(raw);
      if (inFence || line.length < THRESHOLDS.duplicateMinChars) continue;
      if (firstSeen.has(line)) dups.push({ line: raw.trim(), first: firstSeen.get(line), again: f.path });
      else firstSeen.set(line, f.path);
    }
  }
  return dups;
}

function dedupeByPath(items) {
  const seen = new Set();
  return items.filter((i) => (seen.has(i.path + i.kind) ? false : seen.add(i.path + i.kind)));
}

export function analyzeHost(found, { contextWindow, display }) {
  const items = dedupeByPath(found.items).map((i) => ({ ...i, tokens: estimateTokens(i.text) }));
  const always = items.filter((i) => ALWAYS.has(i.kind));
  const listing = items.filter((i) => LISTING.has(i.kind));
  const agents = items.filter((i) => i.kind === 'agent');
  const sum = (xs) => xs.reduce((a, i) => a + i.tokens, 0);

  // Group listing entries by origin so 180 plugin skills show as one row.
  const groups = new Map();
  for (const i of [...listing, ...agents]) {
    const key = `${i.kind === 'agent' ? 'agent' : 'skill'} listing|${i.origin}`;
    const g = groups.get(key) ?? { kind: i.kind === 'agent' ? 'agent listing' : 'skill listing', source: i.origin, tokens: 0, count: 0 };
    g.tokens += i.tokens;
    g.count += 1;
    groups.set(key, g);
  }
  const rows = [
    ...always.map((i) => ({
      kind: i.kind, tokens: i.tokens, lines: i.text.split('\n').length,
      source: display(i.path) + (i.via ? ` (via ${display(i.via)})` : ''),
    })),
    ...[...groups.values()].map((g) => ({ ...g, source: `${g.source} (${g.count} ${g.count === 1 ? 'entry' : 'entries'})` })),
  ].sort((a, b) => b.tokens - a.tokens);

  const cap = listingCap(found.host, listing, contextWindow);
  if (cap.droppedDescriptions) for (const r of rows) if (r.kind === 'skill listing') r.requestedOnly = true;
  const total = sum(always) + cap.loadedTokens + sum(agents);
  const findings = suggest({ found, always, listing, agents, contextWindow, display, cap });
  return {
    host: found.host,
    totalTokens: total,
    breakdown: { files: sum(always), skillListing: cap.loadedTokens, skillListingRequested: sum(listing), agentListing: sum(agents) },
    listingCap: cap,
    rows,
    onDemand: {
      conditionalRules: items.filter((i) => i.kind === 'rule-conditional').map((i) => ({ source: display(i.path), tokens: i.tokens })),
      hiddenSkills: items.filter((i) => i.kind === 'skill-hidden').length,
    },
    mcp: found.mcp,
    plugins: found.plugins,
    findings: findings.sort((a, b) => rank(a.severity) - rank(b.severity) || (b.saves ?? 0) - (a.saves ?? 0)),
  };
}

// Claude Code keeps the skill listing within ~1% of the context window. Over budget it drops
// descriptions (least-used skills first) but keeps every name. Codex: no documented cap.
export function listingCap(host, listing, contextWindow) {
  const requested = listing.reduce((a, i) => a + i.tokens, 0);
  if (host !== 'claude') return { budgetTokens: null, requestedTokens: requested, loadedTokens: requested, droppedDescriptions: 0 };
  const budget = Math.round(contextWindow * THRESHOLDS.skillListingBudgetFraction);
  if (requested <= budget) return { budgetTokens: budget, requestedTokens: requested, loadedTokens: requested, droppedDescriptions: 0 };
  // Keep the cheapest entries whole, drop descriptions of the rest (we cannot know usage order).
  const sorted = [...listing].sort((a, b) => a.tokens - b.tokens);
  let loaded = 0;
  let dropped = 0;
  for (const i of sorted) {
    if (loaded + i.tokens <= budget) loaded += i.tokens;
    else { loaded += estimateTokens(`${i.name}`) + 1; dropped += 1; }
  }
  return { budgetTokens: budget, requestedTokens: requested, loadedTokens: loaded, droppedDescriptions: dropped };
}

const fmt = (n) => Number(n).toLocaleString('en-US');
const rank = (s) => ({ high: 0, medium: 1, low: 2, info: 3 })[s] ?? 4;

function suggest({ found, always, listing, agents, contextWindow, display, cap }) {
  const out = [];
  const add = (severity, target, message, saves = null, category = target) => out.push({ severity, target, message, saves, category });

  for (const i of always) {
    const lines = i.text.split('\n').length;
    if (i.kind === 'import') {
      add('medium', display(i.path), `Imported by ${display(i.via)}, so it loads in full at every start; imports do not defer anything. If it is reference material, replace the @-import with a plain sentence naming the path, so the agent reads it only when needed.`, i.tokens, 'import');
    } else if (i.kind !== 'auto-memory' && (lines > THRESHOLDS.bigFileLines || i.tokens > THRESHOLDS.bigFileTokens)) {
      add('medium', display(i.path), `${lines} lines, about ${fmt(i.tokens)} tokens at every session start. Keep the rules that change behavior in every session; move architecture notes, command lists and background into a file the agent reads on demand.`, null, 'big-file');
    }
    const code = fencedCode(i.text);
    if (code.lines > THRESHOLDS.codeBlockLines) {
      add('low', display(i.path), `${code.lines} lines of fenced code examples (about ${fmt(code.tokens)} tokens). Examples rarely need to be in every session; move them to a reference file.`, code.tokens, 'code-examples');
    }
    if (i.kind === 'rule') {
      const glob = pathHint(i.rulePath ?? i.path);
      if (glob) add('medium', display(i.path), `Loads in every session but looks language-specific. Add frontmatter \`paths: ["${glob}"]\` so it loads only when matching files are touched.`, i.tokens, 'rule-paths');
    }
    if (i.kind === 'auto-memory' && i.truncated) {
      add('medium', display(i.path), `${fmt(i.totalLines)} lines; only the first ${LIMITS.memoryMaxLines} lines (or 25 KB) load at start, so the rest is invisible to the agent. Keep MEMORY.md as a short index and move details to topic files.`);
    }
  }

  const dups = findDuplicates(always);
  if (dups.length) {
    const tokens = dups.reduce((a, d) => a + estimateTokens(d.line), 0);
    const pairs = [...new Set(dups.map((d) => (d.first === d.again ? `within ${display(d.first)}` : `${display(d.first)} and ${display(d.again)}`)))].slice(0, 3);
    add('medium', pairs.join('; '), `${dups.length} duplicated line(s) across always-loaded files. Keep each rule in one place.`, tokens);
  }

  if (found.host === 'claude') {
    if (cap.droppedDescriptions) {
      add('high', 'skill listing', `${listing.length} skills and commands ask for about ${fmt(cap.requestedTokens)} tokens of descriptions; the budget is about ${fmt(cap.budgetTokens)} (1% of a ${contextWindow.toLocaleString('en-US')}-token window). Claude Code keeps the names but drops descriptions, roughly ${cap.droppedDescriptions} of them here, starting with the least-used skills. A skill without its description rarely triggers on its own. Disable plugins and skills you do not use; the cost here is lost triggering more than tokens.`);
    }
    const agentTokens = agents.reduce((a, i) => a + i.tokens, 0);
    if (agentTokens > THRESHOLDS.agentListingWarnTokens) {
      add('medium', 'agent listing', `About ${fmt(agentTokens)} tokens of subagent descriptions (Claude Code warns above ${fmt(THRESHOLDS.agentListingWarnTokens)}). Remove agents you never delegate to.`, agentTokens - THRESHOLDS.agentListingWarnTokens);
    }
    const missing = found.plugins.filter((p) => !p.found).map((p) => p.id);
    if (missing.length) add('info', 'plugins', `Enabled but not found on disk, so not measured: ${missing.join(', ')}.`);
  } else {
    const bytes = always.reduce((a, i) => a + Buffer.byteLength(i.text), 0);
    if (bytes > THRESHOLDS.codexDocMaxBytes) {
      add('high', 'AGENTS.md chain', `${fmt(bytes)} bytes of AGENTS.md; Codex stops at project_doc_max_bytes (32 KiB by default), so the end of the chain is cut off.`, Math.round(((bytes - THRESHOLDS.codexDocMaxBytes) / bytes) * always.reduce((a, i) => a + i.tokens, 0)));
    }
  }

  // Long descriptions: name each file you own; for plugins (overwritten on update) give one line per plugin.
  const perPlugin = new Map();
  for (const i of [...listing, ...agents]) {
    if (!(i.descChars > THRESHOLDS.longDescriptionChars)) continue;
    // Over the listing budget, shorter descriptions buy triggering, not tokens.
    const saves = cap.droppedDescriptions && i.kind !== 'agent' ? 0 : Math.round(i.tokens * (1 - TARGET_DESCRIPTION_CHARS / i.descChars));
    if (i.origin.startsWith('plugin ')) {
      const p = perPlugin.get(i.origin) ?? { count: 0, saves: 0 };
      perPlugin.set(i.origin, { count: p.count + 1, saves: p.saves + saves });
    } else {
      add('low', display(i.path), `Description is ${i.descChars} characters and loads in every session. Say what it does and when to use it in about ${TARGET_DESCRIPTION_CHARS}.`, saves, 'long-description');
    }
  }
  for (const [origin, p] of perPlugin) {
    add('low', origin, `${p.count} description(s) over ${THRESHOLDS.longDescriptionChars} characters. Plugin files are replaced on update, so editing them does not stick; disable the plugin if you rarely use it, or report it upstream.`, p.saves, 'plugin-descriptions');
  }

  if (found.skipped?.length) {
    const list = found.skipped.slice(0, 5).map((f) => `${display(f.path)} (${(f.bytes / 1048576).toFixed(1)} MiB)`).join(', ');
    add('medium', 'files too big to read', `${found.skipped.length} file(s) over 4 MiB were not read: ${list}${found.skipped.length > 5 ? ', ...' : ''}. Their size was not measured; if your agent loads them, they cost a large share of the context window. Check that they belong in the always-loaded setup.`);
  }

  if (found.mcp.length) {
    const names = found.mcp.map((m) => m.name).join(', ');
    add(found.mcp.length > THRESHOLDS.manyMcpServers ? 'medium' : 'info', 'MCP servers', `${found.mcp.length} configured (${names}). Their tool names and server instructions load at start; the size depends on each server and is not measured by this script. Disable servers a project does not use.`);
  }
  return groupRepeats(out);
}

// More than three findings of the same kind become one finding that names the first three.
const GROUP_AFTER = 3;
export function groupRepeats(findings) {
  const byCategory = new Map();
  for (const f of findings) byCategory.set(f.category, [...(byCategory.get(f.category) ?? []), f]);
  const out = [];
  for (const group of byCategory.values()) {
    if (group.length <= GROUP_AFTER) { out.push(...group); continue; }
    const sorted = [...group].sort((a, b) => (b.saves ?? 0) - (a.saves ?? 0));
    const saves = sorted.reduce((a, f) => a + (f.saves ?? 0), 0);
    const names = sorted.slice(0, GROUP_AFTER).map((f) => f.target).join(', ');
    out.push({
      ...sorted[0],
      target: `${group.length} similar findings`,
      message: `Example, ${sorted[0].target}: ${sorted[0].message} The same kind of finding applies to ${names} and ${group.length - GROUP_AFTER} more; details differ per item, --json lists each one.`,
      saves: saves || null,
      grouped: sorted,
    });
  }
  return out;
}
