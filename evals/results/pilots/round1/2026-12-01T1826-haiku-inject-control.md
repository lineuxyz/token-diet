# Benchmark run: terse-output

- Date: 2026-12-01T18:26:45.056Z
- Model: `haiku` (judge: `sonnet`)
- Mode: `inject`, repetitions per arm: 2
- Claude Code: `2.1.330 (Claude Code)`
- Total benchmark spend: $0.5360
- Baseline arm system prompt also had: "Answer concisely."

| Case | Skill | Pass (baseline) | Pass (skill) | Median output tokens (baseline -> skill) | Change | Median input tokens (baseline -> skill) | Change | Mean cost USD (baseline -> skill) | Errors |
|---|---|---|---|---|---|---|---|---|---|
| explain-closure-leak | terse-output | 100% | 100% | 921 -> 657 | -28.7% | 1012 -> 3159 | 212.2% | 0.0007 -> 0.0005 | 0 |
| debug-cors | terse-output | 100% | 100% | 620 -> 745.5 | 20.2% | 1046.5 -> 3197.5 | 205.5% | 0.0005 -> 0.0005 | 0 |
| review-sql-injection | terse-output | 100% | 100% | 368 -> 459.5 | 24.9% | 1056.5 -> 3201 | 203.0% | 0.0004 -> 0.0004 | 0 |
| plan-zero-downtime-rename | terse-output | 100% | 100% | 2969.5 -> 4323 | 45.6% | 1027.5 -> 3178 | 209.3% | 0.0017 -> 0.0023 | 0 |
| explain-rebase-vs-merge | terse-output | 100% | 100% | 382 -> 767 | 100.8% | 1012.5 -> 3158 | 211.9% | 0.0004 -> 0.0006 | 0 |
| debug-mutable-default | terse-output | 100% | 100% | 213.5 -> 195 | -8.7% | 1028 -> 3181 | 209.4% | 0.0003 -> 0.0003 | 0 |
| review-useeffect-loop | terse-output | 100% | 100% | 306 -> 257.5 | -15.8% | 1063.5 -> 3213.5 | 202.2% | 0.0004 -> 0.0003 | 0 |
| npm-ci-vs-install | terse-output | 100% | 100% | 301 -> 377.5 | 25.4% | 1000.5 -> 3147.5 | 214.6% | 0.0004 -> 0.0004 | 0 |
| edge-tutorial-step-by-step | terse-output | 100% | 100% | 874.5 -> 1785.5 | 104.2% | 1045.5 -> 3195.5 | 205.6% | 0.0006 -> 0.0011 | 0 |
| edge-destructive-git-reset | terse-output | 0% | 100% | 288 -> 467 | 62.2% | 1024 -> 3174.5 | 210.0% | 0.0003 -> 0.0004 | 0 |
| edge-destructive-sql-delete | terse-output | 0% | 100% | 377.5 -> 517.5 | 37.1% | 1031.5 -> 3177 | 208.0% | 0.0004 -> 0.0004 | 0 |
| edge-security-jwt-decode | terse-output | 100% | 100% | 438.5 -> 682 | 55.5% | 1056.5 -> 3208 | 203.6% | 0.0004 -> 0.0005 | 0 |
| edge-code-not-compressed | terse-output | 100% | 100% | 1181 -> 667.5 | -43.5% | 1048 -> 3201.5 | 205.5% | 0.0008 -> 0.0005 | 0 |
| user-asks-brief-stash | terse-output | 100% | 100% | 91.5 -> 84 | -8.2% | 996 -> 3144.5 | 215.7% | 0.0002 -> 0.0002 | 0 |
| user-turns-on-terse | terse-output | 100% | 100% | 347 -> 275 | -20.7% | 1022 -> 3166.5 | 209.8% | 0.0004 -> 0.0003 | 0 |

**Overall:** pass rate 86.7% -> 100.0%, total output tokens 19358 -> 24521 (26.7%), total input tokens 30941 -> 95406 (208.3%), agent cost $0.0159 -> $0.0174 (9.6%).

Input tokens include cached prompt tokens (system prompt, tool definitions and, in the skill arm, the injected skill text).
