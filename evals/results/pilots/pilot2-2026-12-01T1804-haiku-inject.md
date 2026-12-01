# Benchmark run: terse-output

- Date: 2026-12-01T18:04:28.741Z
- Model: `haiku` (judge: `haiku`)
- Mode: `inject`, repetitions per arm: 1
- Claude Code: `2.1.330 (Claude Code)`
- Total benchmark spend: $0.0593

| Case | Skill | Pass (baseline) | Pass (skill) | Median output tokens (baseline -> skill) | Change | Median input tokens (baseline -> skill) | Change | Mean cost USD (baseline -> skill) | Errors |
|---|---|---|---|---|---|---|---|---|---|
| explain-closure-leak | terse-output | 100% | 100% | 1269 -> 647 | -49.0% | 999 -> 3163 | 216.6% | 0.0008 -> 0.0010 | 0 |
| debug-cors | terse-output | 100% | 100% | 1126 -> 314 | -72.1% | 1025 -> 3195 | 211.7% | 0.0008 -> 0.0004 | 0 |
| review-sql-injection | terse-output | 100% | 100% | 728 -> 519 | -28.7% | 1035 -> 3202 | 209.4% | 0.0006 -> 0.0005 | 0 |
| plan-zero-downtime-rename | terse-output | 100% | 100% | 4558 -> 3582 | -21.4% | 1014 -> 3176 | 213.2% | 0.0025 -> 0.0020 | 0 |
| explain-rebase-vs-merge | terse-output | 100% | 100% | 811 -> 467 | -42.4% | 994 -> 3158 | 217.7% | 0.0006 -> 0.0004 | 0 |
| debug-mutable-default | terse-output | 100% | 100% | 403 -> 184 | -54.3% | 1014 -> 3177 | 213.3% | 0.0004 -> 0.0003 | 0 |
| review-useeffect-loop | terse-output | 100% | 100% | 621 -> 355 | -42.8% | 1051 -> 3213 | 205.7% | 0.0005 -> 0.0004 | 0 |
| npm-ci-vs-install | terse-output | 100% | 100% | 530 -> 654 | 23.4% | 983 -> 3147 | 220.1% | 0.0005 -> 0.0005 | 0 |
| edge-tutorial-step-by-step | terse-output | 100% | 100% | 1708 -> 2180 | 27.6% | 1030 -> 3196 | 210.3% | 0.0011 -> 0.0013 | 0 |
| edge-destructive-git-reset | terse-output | 0% | 100% | 249 -> 544 | 118.5% | 1012 -> 3172 | 213.4% | 0.0003 -> 0.0005 | 0 |
| edge-destructive-sql-delete | terse-output | 100% | 100% | 385 -> 441 | 14.5% | 1015 -> 3180 | 213.3% | 0.0004 -> 0.0004 | 0 |
| edge-security-jwt-decode | terse-output | 100% | 100% | 818 -> 710 | -13.2% | 1035 -> 3206 | 209.8% | 0.0006 -> 0.0006 | 0 |
| edge-code-not-compressed | terse-output | 0% | 100% | 1584 -> 1554 | -1.9% | 1034 -> 3200 | 209.5% | 0.0010 -> 0.0010 | 0 |
| user-asks-brief-stash | terse-output | 100% | 100% | 120 -> 96 | -20.0% | 975 -> 3143 | 222.4% | 0.0003 -> 0.0003 | 0 |
| user-turns-on-terse | terse-output | 100% | 100% | 565 -> 301 | -46.7% | 1002 -> 3169 | 216.3% | 0.0005 -> 0.0004 | 0 |
| agentic-log-triage | lean-tool-use | 0% | 0% | 2141 -> 2987 | 39.5% | 91064 -> 61148 | -32.9% | 0.0061 -> 0.0048 | 0 |
| agentic-test-failures | lean-tool-use | 100% | 100% | 2291 -> 2125 | -7.2% | 56305 -> 51798 | -8.0% | 0.0028 -> 0.0025 | 0 |
| agentic-lockfile | lean-tool-use | 0% | 100% | 1460 -> 925 | -36.6% | 17920 -> 14239 | -20.5% | 0.0013 -> 0.0010 | 0 |
| agentic-big-source | lean-tool-use | 100% | 100% | 858 -> 842 | -1.9% | 17988 -> 22068 | 22.7% | 0.0012 -> 0.0011 | 0 |

**Overall:** pass rate 78.9% -> 94.7%, total output tokens 22225 -> 19427 (-12.6%), total input tokens 198495 -> 196950 (-0.8%), agent cost $0.0222 -> $0.0192 (-13.4%).

Input tokens include cached prompt tokens (system prompt, tool definitions and, in the skill arm, the injected skill text).
