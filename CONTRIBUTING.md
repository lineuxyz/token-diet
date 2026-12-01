# Contributing

Issues and pull requests are welcome. Two rules keep this pack honest.

1. **Measure, do not guess.** A change to a SKILL.md needs a benchmark run that shows what it
   did. Run the relevant cases before and after, commit the result files in `evals/results/`,
   and update `docs/benchmarks.md` if headline numbers move. Report regressions too.
2. **Short beats complete.** Every line of a skill is paid as input on every turn after it
   loads. Add a rule only if a benchmark case or a real transcript shows the agent getting it
   wrong without it.

## Checks

```bash
node tests/validate.mjs           # frontmatter, manifests, links, hidden Unicode, secrets (best-effort)
node --test tests/*.test.mjs      # context-audit unit tests
bash tests/test_install.sh        # installer, in a throwaway HOME
shellcheck install.sh tests/*.sh
claude plugin validate .
node evals/run.mjs --dry-run      # benchmark suite is well-formed
```

## Benchmarks

```bash
node evals/run.mjs --mode inject --model haiku --reps 3 --concurrency 3 --budget-usd 5
node evals/run.mjs --only debug-cors,agentic-log-triage --reps 1   # quick check
```

`evals/run.mjs` uses the `claude` CLI and spends real API credit. `--budget-usd` stops new trials
once the running spend passes the limit.

If you change `skills/context-audit/scripts/estimate.mjs`, re-run
`node evals/calibrate-tokens.mjs evals/calibration-samples/*` and keep the unit test passing.

## Style

Docs are written for engineers: short sentences, real numbers, no marketing words. Translations
(pt-BR, es) are updated in the same pull request as the English text.
