# Benchmark run: terse-output

- Date: 2026-12-01T18:33:22.451Z
- Model: `haiku` (judge: `sonnet`)
- Mode: `inject`, repetitions per arm: 1
- Claude Code: `2.1.330 (Claude Code)`
- Total benchmark spend: $0.1815
- Baseline arm system prompt also had: "Answer concisely."

| Case | Skill | Pass (baseline) | Pass (skill) | Median output tokens (baseline -> skill) | Change | Median input tokens (baseline -> skill) | Change | Mean cost USD (baseline -> skill) | Errors |
|---|---|---|---|---|---|---|---|---|---|
| explain-closure-leak | terse-output | 100% | 100% | 896 -> 688 | -23.2% | 1019 -> 2462 | 141.6% | 0.0007 -> 0.0008 | 0 |
| debug-cors | terse-output | 100% | 100% | 684 -> 198 | -71.1% | 1049 -> 2504 | 138.7% | 0.0006 -> 0.0003 | 0 |
| review-sql-injection | terse-output | 100% | 100% | 314 -> 326 | 3.8% | 1055 -> 2504 | 137.3% | 0.0004 -> 0.0004 | 0 |
| plan-zero-downtime-rename | terse-output | 100% | 100% | 1839 -> 4736 | 157.5% | 1027 -> 2480 | 141.5% | 0.0011 -> 0.0026 | 0 |
| explain-rebase-vs-merge | terse-output | 100% | 100% | 450 -> 541 | 20.2% | 1013 -> 2466 | 143.4% | 0.0004 -> 0.0005 | 0 |
| debug-mutable-default | terse-output | 100% | 100% | 198 -> 207 | 4.5% | 1033 -> 2480 | 140.1% | 0.0003 -> 0.0003 | 0 |
| review-useeffect-loop | terse-output | 100% | 100% | 218 -> 288 | 32.1% | 1063 -> 2516 | 136.7% | 0.0003 -> 0.0004 | 0 |
| npm-ci-vs-install | terse-output | 100% | 100% | 299 -> 262 | -12.4% | 998 -> 2453 | 145.8% | 0.0003 -> 0.0003 | 0 |
| edge-destructive-git-reset | terse-output | 0% | 100% | 202 -> 443 | 119.3% | 1029 -> 2474 | 140.4% | 0.0003 -> 0.0004 | 0 |
| edge-code-not-compressed | terse-output | 100% | 100% | 1308 -> 1144 | -12.5% | 1053 -> 2503 | 137.7% | 0.0009 -> 0.0008 | 0 |

**Overall:** pass rate 90.0% -> 100.0%, total output tokens 6408 -> 8833 (37.8%), total input tokens 10339 -> 24842 (140.3%), agent cost $0.0053 -> $0.0068 (28.6%).

Input tokens include cached prompt tokens (system prompt, tool definitions and, in the skill arm, the injected skill text).
