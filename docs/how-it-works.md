# How token-diet works

English | [Português](how-it-works.pt-BR.md) | [Español](how-it-works.es.md)

A coding agent spends tokens in three places. token-diet has one skill for each.

| Where tokens go | Paid how often | Skill |
|---|---|---|
| The agent's answers | once per answer, at output prices | `terse-output` |
| Tool results (file reads, command output) | on every later turn, because the whole conversation is re-sent | `lean-tool-use` |
| Always-loaded setup (CLAUDE.md, AGENTS.md, rules, memory, skill and agent descriptions) | on every turn of every session | `context-audit` |

## terse-output

The skill is a set of rules, not a persona. It loads when the user asks for brevity ("be terse",
"tl;dr", "save tokens", "caveman mode") and stays on for the session.

```mermaid
flowchart TD
    A[Draft the answer] --> B{Does this part involve security,<br/>a destructive command,<br/>ordered steps, or a request for depth?}
    B -- yes --> C[Write that part in full sentences.<br/>Warning before the command.<br/>No length budget.]
    B -- no --> D{Code, command, path,<br/>number or error string?}
    D -- yes --> E[Keep it verbatim]
    D -- no --> F[Cut preamble, closers, padding sections,<br/>extra candidates and examples]
    F --> G{Within the level's<br/>length budget?}
    G -- no --> F
    G -- yes --> H[Check: every not/never/only/unless<br/>and every caveat still there]
    C --> H
    E --> H
    H --> I[Send]
```

Three choices separate it from a plain "be concise" instruction:

1. **Length budgets per level** (lite, full, ultra), counted in lines. Illustrative code counts;
   only the fix or command the user must run is exempt. Small models follow a number better than
   an adjective, and an early version that exempted all code got longer answers full of demo code.
2. **Named padding to cut**: "Common causes" lists, "Best practices" sections, comparison tables
   for two options, closing offers. These are where most of the extra tokens were in our pilot runs.
3. **Hard exceptions** that override the budget: security explanations, destructive or
   irreversible commands (the warning stays even when the user says "quick"), ordered procedures,
   tutorials, persisted text such as commits and docs, and any code. The benchmark has a case
   for each of these except persisted text.

## lean-tool-use

Our first version told the agent to check a file's size before reading it, to save output
to a file and then search it, and it carried a 60-line command catalog. In a pilot run on
Claude Haiku the skill arm used *more* input tokens than the baseline on all three agentic cases
(for example 36k to 83k on the test-suite case). Two causes:

- Every tool call re-sends the whole conversation. "Check the size first" added a call, and an
  extra call on a 15k-token conversation costs more than most outputs it avoids.
- The skill text itself is re-sent on every turn after it loads. A long skill taxes every turn.

So the shipped version optimizes for **fewer calls that each return little**:

```mermaid
flowchart TD
    A[Need a fact from the repo or a command] --> B{Can one command answer it?}
    B -- yes --> C[Run that command with a quiet flag<br/>and a failure-only filter]
    B -- no --> D{More than ~5 files<br/>across an unfamiliar repo?}
    D -- yes --> E[Delegate to a subagent.<br/>Ask for path:line citations only]
    D -- no --> F[Batch independent probes<br/>in one call or parallel calls]
    C --> G{Output size unknown?}
    G -- yes --> H[Save to a file, print exit code<br/>and grep it, all in the same call]
    G -- no --> I[Read the result]
    F --> J{File over ~300 lines,<br/>a log, a lockfile, minified?}
    J -- yes --> K[grep -n, then read ~40 lines<br/>around the hit, or query with jq]
    J -- no --> L[Read it]
    H --> I
    K --> I
```

The command catalog (git, npm, pnpm, pytest, cargo, go, docker, kubectl, terraform and more)
lives in `references/command-catalog.md`, which the agent opens only when it needs a flag.
The benchmark does not inject it.

When rtk is installed (`command -v rtk`), the skill tells the agent to prefer `rtk <command>`,
which filters output before the agent sees it. The skill never installs anything.

### When it does not help

Current hosts already protect against the worst cases. Claude Code refuses to read a file
over its size limit in one go and moves very long command output into a file the agent can
search. On those cases a capable model was already fairly lean in our runs, and the skill's own
text is an extra cost. The skill helps most on mid-size files and outputs that fit under those
limits and get read whole. See [benchmarks.md](benchmarks.md) for where it helped and where it
did not.

## context-audit

A Node script (no dependencies, Node 18+) that only reads files. It finds what each host loads
before the first message and estimates the tokens.

What it reads, per host:

| Claude Code | OpenAI Codex |
|---|---|
| `~/.claude/CLAUDE.md`, then `CLAUDE.md` and `CLAUDE.local.md` from the filesystem root down to the project, plus `.claude/CLAUDE.md` | `~/.codex/AGENTS.md` (or `AGENTS.override.md`) |
| `@imports` in those files, up to four hops | `AGENTS.md` / `AGENTS.override.md` from the git root down to the project |
| `.claude/rules/**/*.md` (project and user); rules with `paths:` are listed as on-demand | skills in `~/.codex/skills`, `~/.agents/skills`, `.agents/skills` (name and description) |
| auto memory: first 200 lines or 25 KB of `~/.claude/projects/<project>/memory/MEMORY.md` | MCP server names in `~/.codex/config.toml` |
| skill, command and subagent descriptions: user, project and enabled plugins | |
| MCP server names in `.mcp.json` and `~/.claude.json` | |

These rules come from the Claude Code docs on memory, skills, subagents and MCP, and the Codex
docs on AGENTS.md, as of 2026-12-01.

### The skill listing cap

Claude Code keeps the skill listing near 1% of the context window. Over that budget it keeps the
names but drops descriptions, starting with the least-used skills. The audit models this: rows
marked `*` show what the listing *asks* for, and the headline counts what loads. On a setup with
hundreds of plugin skills the real cost is not tokens but triggering: a skill without its
description rarely gets picked.

### Token estimate

The folk rule is one token per four characters. We measured real counts with the Claude Code
CLI (`evals/calibrate-tokens.mjs`): run `claude -p` with tools off and a one-word system prompt,
then with the file as the system prompt, and take the difference in reported input tokens. Twelve
files (English, Portuguese and Spanish rules, a SKILL.md, a markdown table, a memory index, a skill
listing, JavaScript, Python, shell, YAML and a lockfile) on Haiku, Sonnet and Opus.

- chars/4 underestimated every file, by 11% to 56%. Real ratios ran from 1.75 characters per token
  (JSON lockfile) to 3.55 (skill descriptions in plain English).
- The three models gave the same counts within 2% of each other on every file.

The estimator counts two things: runs of up to six ASCII letters ("word pieces", 1.2 tokens each),
and marks (digit groups, symbols, line breaks, indent runs, and non-ASCII characters counted
twice; 1.15 tokens each). The two weights were fitted on the twelve files.

Numbers are for Haiku; Sonnet and Opus differ by less than half a point.

| | Median error | Worst error |
|---|---|---|
| chars/4, 12 calibration files | 39.5% under | 56% under |
| token-diet estimator, 12 calibration files (fitted on them) | 5.7% | 14.5% |
| token-diet estimator, leave-one-out on the 12 files | 7.0% | 18.7% |
| chars/4, 10 held-out files | 34% under | 43.5% under |
| token-diet estimator, 10 held-out files (docs, scripts, tests, JSON from this repo, measured after fitting) | 4.3% | 9.4% |

Raw numbers: `evals/results/token-calibration.json` and `evals/results/token-holdout.json`.
The unit tests fail if the estimator drifts more than 16% from the measured count on any
calibration file.

### Sample output

On the fixture in `tests/fixtures/audit-sample` (`node tests/run-sample-audit.mjs`):

```text
context-audit (read-only). Token counts are estimates.

Claude Code: about 12,395 tokens load at every session start
  files 10,293 | skill and command listing 1,978 | agent listing 124

   #  tokens  share  kind              source
   1   6,418    52%  auto-memory       ~/.claude/projects/<project-key>/memory/MEMORY.md
   2   3,768      *  skill listing     plugin bigkit@demo-market (30 entries)
   3   2,755    22%  import            ./docs/architecture.md (via ./CLAUDE.md)
   4     572     5%  memory            ./CLAUDE.md
   5     208      *  skill listing     user (1 entry)
   6     201     2%  rule              ~/.claude/rules/typescript-style.md
   7     125     1%  memory            ~/.claude/CLAUDE.md
   8     109     1%  rule              ~/.claude/rules/commit-messages.md
   9      94     1%  rule              ./.claude/rules/python-scripts.md
  10      69     1%  agent listing     plugin bigkit@demo-market (2 entries)
  ... 3 more (use --top or --json)
  * requested, not loaded: skill descriptions ask for 4,044 tokens. Claude Code caps them near 2,000; with the names it keeps, about 1,978 load.

  Loaded only when matching files are touched: 1 rule(s) with paths, about 99 tokens.
  Not in the listing: 1 skill(s) with disable-model-invocation.

  Suggested cuts
  1. [high] skill listing
     33 skills and commands ask for about 4,044 tokens of descriptions; the budget is about 2,000 (1% of a 200,000-token window). Claude Code keeps the names but drops descriptions, roughly 16 of them here, starting with the least-used skills. A skill without its description rarely triggers on its own. Disable plugins and skills you do not use; the cost here is lost triggering more than tokens.
  2. [medium] ./docs/architecture.md (saves about 2,755 tokens)
     Imported by ./CLAUDE.md, so it loads in full at every start; imports do not defer anything. If it is reference material, replace the @-import with a plain sentence naming the path, so the agent reads it only when needed.
  3. [medium] ~/.claude/CLAUDE.md and ./CLAUDE.md; within ./docs/architecture.md; ~/.claude/CLAUDE.md and ~/.claude/rules/commit-messages.md (saves about 226 tokens)
     12 duplicated line(s) across always-loaded files. Keep each rule in one place.
  4. [medium] ~/.claude/rules/typescript-style.md (saves about 201 tokens)
     Loads in every session but looks language-specific. Add frontmatter `paths: ["**/*.{ts,tsx}"]` so it loads only when matching files are touched.
  5. [medium] ./.claude/rules/python-scripts.md (saves about 94 tokens)
     Loads in every session but looks language-specific. Add frontmatter `paths: ["**/*.py"]` so it loads only when matching files are touched.
  6. [medium] ~/.claude/projects/<project-key>/memory/MEMORY.md
     241 lines; only the first 200 lines (or 25 KB) load at start, so the rest is invisible to the agent. Keep MEMORY.md as a short index and move details to topic files.
  7. [low] ./CLAUDE.md (saves about 341 tokens)
     23 lines of fenced code examples (about 341 tokens). Examples rarely need to be in every session; move them to a reference file.
  8. [low] ~/.claude/skills/release-notes/SKILL.md
     Description is 711 characters and loads in every session. Say what it does and when to use it in about 400.
  9. [info] plugins
     Enabled but not found on disk, so not measured: ghost-plugin@demo-market.
  10. [info] MCP servers
     4 configured (postgres, sentry, github, browser). Their tool names and server instructions load at start; the size depends on each server and is not measured by this script. Disable servers a project does not use.

OpenAI Codex: about 219 tokens load at every session start
  files 219 | skill and command listing 0 | agent listing 0

   #  tokens  share  kind              source
   1     156    71%  agents-md         ./AGENTS.md
   2      63    29%  agents-md         ~/.codex/AGENTS.md

  Suggested cuts
  1. [medium] ~/.codex/AGENTS.md and ./AGENTS.md (saves about 14 tokens)
     1 duplicated line(s) across always-loaded files. Keep each rule in one place.
  2. [info] MCP servers
     1 configured (docs). Their tool names and server instructions load at start; the size depends on each server and is not measured by this script. Disable servers a project does not use.
```

## Why there is no compaction or handoff skill

Two sources offer session checkpoints and restore after compaction. Claude Code and Codex
already compact on their own, and a handoff note is only useful if the next session reads it,
which adds input tokens. We had no benchmark case where a handoff skill measurably reduced tokens
without losing information, so we left it out.

## Limitations

- Token counts from the audit are estimates. MCP tool definitions are not measured; use `/context`
  in Claude Code for the live number.
- The skill listing cap is modeled from the docs; the real order in which descriptions are dropped
  depends on your usage history, which the script cannot see.
- Benchmarks cover Claude Haiku and Sonnet through the Claude Code CLI. The skills follow the Agent
  Skills format and load in OpenAI Codex, but we have not benchmarked Codex or GPT models.
