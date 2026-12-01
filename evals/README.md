# Benchmarks for maintainers

- `run.mjs`: A/B runner (baseline vs skill) on top of `claude -p`. See its header for flags.
- `cases.json`: 19 cases. Most use `terse-output`; cases that set `"skill": "lean-tool-use"` run
  with tools in a copy of a fixture folder.
- `fixtures/`: synthetic repos for agentic cases. Regenerate with `node evals/make-fixtures.mjs`
  (seeded, so the output is identical).
- `calibrate-tokens.mjs` and `calibration-samples/`: real token counts for the audit's estimator.
- `rerender.mjs`: rebuild a result's markdown table from its JSON.
- `group-stats.mjs`: the group totals quoted in the docs.
- `estimator-stats.mjs`: the estimator error numbers quoted in the docs
  (`calibration-holdout/` holds frozen copies of the held-out files).
- `sanitize-results.mjs`: strip local paths and the user name from result files (the runner does
  this itself since version 1.1).
- `results/`: every run cited in `docs/benchmarks.md`. `results/pilots/` holds the earlier
  iterations described there.

Every run is sandboxed: Bash runs in the OS sandbox, agentic cases use `acceptEdits` inside a temp
folder, auto memory is off. Results are real CLI usage. Re-running costs API credit; set
`--budget-usd`. The judge defaults to Sonnet (`SKILL_EVAL_JUDGE_MODEL` overrides it).
