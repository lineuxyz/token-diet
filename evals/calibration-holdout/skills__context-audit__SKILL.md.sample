---
name: context-audit
description: Measures the context an agent loads before the user types anything (CLAUDE.md and AGENTS.md chains, @imports, rules folders, auto memory, skill, command and subagent descriptions, plugins, MCP servers), ranks the biggest offenders with token estimates, and proposes concrete cuts. Read-only script, no network. Use when the user asks why sessions are slow or expensive, why the context fills up fast, what loads at startup, about "ghost tokens", to audit or slim down CLAUDE.md, AGENTS.md, memory, skills or plugins, or before adding more always-on rules.
---

# Context audit

Everything in this audit is paid on every turn of every session, before any work happens.
Cutting 3,000 always-loaded tokens beats trimming one long answer.

## 1. Run the script

The script ships next to this file. It only reads files and never edits, moves or deletes them.

```bash
node <this-skill-folder>/scripts/context-audit.mjs --project . --top 15
```

`<this-skill-folder>` is where this SKILL.md lives, for example `~/.claude/skills/context-audit`,
`~/.agents/skills/context-audit`, `.claude/skills/context-audit` in the project, or the plugin
folder. Useful flags:

- `--host claude` or `--host codex` to audit one host.
- `--context-window 1000000` when the model runs with a 1M-token window (raises the skill listing budget).
- `--json` for the full item list.
- `--max-tokens 8000` exits 1 when a host loads more than that; handy in CI.

Requires Node 18 or newer. If Node is missing, say so and stop; do not install it.

## 2. Read the report

- The headline is the estimated tokens loaded at every session start, per host.
- Rows are ranked by tokens. `*` rows are skill descriptions that were requested but do not
  all fit: Claude Code caps the skill listing near 1% of the context window and drops
  descriptions beyond that, so those skills stop triggering on their own.
- Rules with `paths:` frontmatter load only when matching files are touched; they are listed
  apart and not counted.
- MCP servers are listed by name only. Their up-front cost depends on each server; ask the user
  to check `/context` in Claude Code for the real number.
- Estimates are typically within about 7% of the real count and off by up to about 15% on
  unusual text. Treat small differences as noise.

## 3. Propose cuts, ask, then apply

Present the top three to five findings with the estimated saving each, largest first. Then ask
which ones to apply. Never edit, move or delete the user's memory, rules, skills or settings
without that answer. Make a backup copy first (for example `CLAUDE.md.bak`) when you edit.

What each cut means in practice:

| Finding | Cut |
|---|---|
| Big CLAUDE.md / AGENTS.md | Keep rules that change behavior in every session: commands, conventions, prohibitions. Move architecture notes, history, long examples and command catalogs into `docs/` files, and add one line saying where they are. |
| `@import` of a large file | Imports load the whole file at start. Replace `@docs/x.md` with "Architecture notes: docs/x.md (read when touching module boundaries)." |
| Language-specific rule without `paths:` | Add frontmatter, for example `paths: ["**/*.py"]`, so it loads only for Python files. |
| Duplicated lines | Keep the line in the most specific file; delete the copies. |
| MEMORY.md over 200 lines | Lines past the cap are never loaded. Keep MEMORY.md as a short index, move detail into topic files. |
| Skill listing over budget | Disable plugins and skills the user does not use. Fewer, sharper descriptions trigger better. |
| Long description (own skill) | Rewrite to what it does plus when to use it, with the words users type, in about 400 characters. |
| Long description (plugin) | Plugin files are replaced on update; disable the plugin or report upstream instead of editing. |
| Many MCP servers | Disable per project the servers that project does not use. |

Re-run the script after the changes and report before and after numbers.

## Do not

- Do not delete instructions because they are long. Size is a cost, not a defect. If a rule
  prevents real mistakes, keep it and say so.
- Do not move safety rules (secrets, destructive commands, production access) out of the
  always-loaded files. Those must be present in every session.
- Do not edit files inside a plugin cache or someone else's shared config.
- Do not paste the user's private file contents into the report. Paths and numbers are enough.
