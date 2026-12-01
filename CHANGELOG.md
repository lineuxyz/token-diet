# Changelog

## 1.0.0 (2026-12-01)

First release.

- `terse-output`: payload-first answers in three levels with length budgets, and hard exceptions
  for security, destructive operations, ordered steps, tutorials and code.
- `lean-tool-use`: fewer tool round-trips and smaller tool outputs: batched probes, search then
  read a range, quiet flags, failure-only filters, one-liners over data files, subagent
  delegation, rtk when present. Command catalog in `references/`.
- `context-audit`: read-only Node script that estimates what Claude Code and Codex load at every
  session start, ranks offenders and suggests cuts. Token estimator calibrated against the Claude
  Code CLI on 12 files and 3 models.
- `snippets/always-on.md`: the core rules in five lines for CLAUDE.md or AGENTS.md.
- Benchmarks on Claude Haiku and Sonnet: inject and installed modes, installed plus the snippet,
  and an "Answer concisely." control. Runner sandboxed (OS sandbox, `acceptEdits`, auto memory off)
  and result files scrubbed of local paths.
- Before publishing, fixes from two independent reviews: failure-preserving filters and
  security caveats in the command catalog, skipped-file and grouped findings in context-audit,
  error trials excluded from scoring, installer backups moved out of the skills folder, and an
  independent held-out benchmark.
