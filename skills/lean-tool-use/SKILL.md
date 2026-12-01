---
name: lean-tool-use
description: Keeps tool output and tool round-trips from flooding the context window. Batches probes into one command, searches before reading, reads line ranges instead of whole files, runs tests, builds, git and package managers with quiet flags and failure-only filters, computes answers from logs, lockfiles and data files with one-liners, and hands wide exploration to a subagent. Use when running shell commands, test suites, builds or installs, reading logs or large files, exploring an unfamiliar codebase, or when the user mentions context limits, token usage or expensive sessions.
---

# Lean tool use

Two things fill the context in agent work: big tool outputs, and the number of tool calls.
Every call re-sends the whole conversation, so an extra probing step can cost more than the
output it saves. Aim for the fewest calls that each return only what you need.

## Rules

1. **Plan the answering command first.** Before a tool call, ask what single command would
   answer the question, and run that. Do not spend a call on `ls` or `wc -l` alone.
2. **Batch.** Put independent probes in one shell call (`a; b; c`) or issue parallel tool calls
   in the same turn. Size check, count and first match fit in one command:
   `wc -l app.log; grep -c ERROR app.log; grep -n -m3 ERROR app.log`.
3. **Search, then read a range.** For any file over ~300 lines, locate with `grep -n`/`rg -n`
   (or your search tool), then read about 40 lines around the hit with offset/limit or
   `sed -n '120,160p' file`. Widen only if that did not answer.
4. **Never read whole:** logs, lockfiles (`package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`,
   `Cargo.lock`, `poetry.lock`, `go.sum`), minified or bundled files, source maps, snapshots,
   coverage reports, `node_modules/`. Query them:
   `jq '.packages | to_entries[] | select(.key|endswith("node_modules/ms")) | {k:.key, v:.value.version}' package-lock.json`.
5. **Filter command output in the same call.** Tests, builds and installs print mostly noise.
   Use the quiet flag, and when the size is unknown, save and filter in one go:
   `npm test > /tmp/t.log 2>&1; echo "exit=$?"; grep -n -E 'not ok|✖|FAIL|Error' /tmp/t.log | head -40`.
   This keeps the exit code and the full log for later. Read failures, not passes.
   Quiet flags per tool: [references/command-catalog.md](references/command-catalog.md).
6. **Logs: count, group, first occurrence.**
   `grep -E 'ERROR|FATAL' app.log | cut -d' ' -f3- | cut -c1-120 | sort | uniq -c | sort -rn | head`
   (the `cut -d' ' -f3-` drops date and time so lines group; adjust to the format).
   The most frequent error is often a symptom. Find the earliest one, then read a few lines
   before it.
7. **Compute, do not dump.** For JSON, CSV or data, print the answer with `jq`, `node -e` or
   `python3 -c`, not the file.
8. **No repeats.** Do not re-run a command or re-read a file to double-check unless something
   changed.
9. **Delegate wide sweeps.** If the question needs more than about five files across an
   unfamiliar repo, hand it to a subagent when your host has one (Claude Code: the Agent or Task
   tool, for example the Explore agent). Ask for a short answer with `path:line` citations.
   Skip this when you already know the file; one targeted read is cheaper.
10. **rtk.** If `command -v rtk` succeeds, prefer `rtk git status`, `rtk npm test` and similar.
    Never install tools yourself.

## Read in full when

- The user asks for the whole output or file.
- You are about to edit a region: read it exactly, so the edit matches.
- The first failure's stack trace: read all of it. Cut the noise around it, never the error.
- A security review of a specific file.
- A filter returned nothing. Absence in a narrow filter is not evidence: fix the pattern or
  check the saved log before you conclude something is missing.

## Report

Quote the decisive line (the error, the failing assertion, the count), not the log. Say where
the full output is if you saved it.
