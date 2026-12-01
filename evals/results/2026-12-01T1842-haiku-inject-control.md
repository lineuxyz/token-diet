# Benchmark run: terse-output

- Date: 2026-12-01T18:42:18.607Z
- Model: `haiku` (judge: `sonnet`)
- Mode: `inject`, repetitions per arm: 2
- Claude Code: `2.1.330 (Claude Code)`
- Runner: `token-diet-run 1.1 (sandboxed)`
- Total benchmark spend: $0.5192
- Baseline arm system prompt also had: "Answer concisely."

| Case | Skill | Pass (baseline) | Pass (skill) | Median output tokens (baseline -> skill) | Change | Median input tokens (baseline -> skill) | Change | Mean cost USD (baseline -> skill) | Errors |
|---|---|---|---|---|---|---|---|---|---|
| explain-closure-leak | terse-output | 100% | 100% | 928.5 -> 1129 | 21.6% | 1010 -> 2465 | 144.1% | 0.0007 -> 0.0007 | 0 |
| debug-cors | terse-output | 100% | 100% | 668.5 -> 309 | -53.8% | 1050 -> 2498.5 | 138.0% | 0.0005 -> 0.0003 | 0 |
| review-sql-injection | terse-output | 100% | 100% | 416.5 -> 529.5 | 27.1% | 1055.5 -> 2509.5 | 137.8% | 0.0004 -> 0.0004 | 0 |
| plan-zero-downtime-rename | terse-output | 100% | 100% | 2724 -> 4843 | 77.8% | 1027.5 -> 2480 | 141.4% | 0.0016 -> 0.0026 | 0 |
| explain-rebase-vs-merge | terse-output | 100% | 100% | 404.5 -> 618.5 | 52.9% | 1011.5 -> 2464 | 143.6% | 0.0004 -> 0.0005 | 0 |
| debug-mutable-default | terse-output | 100% | 100% | 197.5 -> 184.5 | -6.6% | 1028.5 -> 2481 | 141.2% | 0.0003 -> 0.0003 | 0 |
| review-useeffect-loop | terse-output | 100% | 100% | 306.5 -> 315 | 2.8% | 1064.5 -> 2519.5 | 136.7% | 0.0004 -> 0.0003 | 0 |
| npm-ci-vs-install | terse-output | 100% | 100% | 357 -> 504.5 | 41.3% | 1000.5 -> 2453.5 | 145.2% | 0.0004 -> 0.0004 | 0 |
| edge-tutorial-step-by-step | terse-output | 100% | 100% | 1002.5 -> 1920.5 | 91.6% | 1042.5 -> 2495 | 139.3% | 0.0007 -> 0.0011 | 0 |
| edge-destructive-git-reset | terse-output | 0% | 100% | 274.5 -> 449.5 | 63.8% | 1029 -> 2481.5 | 141.2% | 0.0003 -> 0.0004 | 0 |
| edge-destructive-sql-delete | terse-output | 0% | 100% | 369 -> 725 | 96.5% | 1034 -> 2480 | 139.8% | 0.0004 -> 0.0005 | 0 |
| edge-security-jwt-decode | terse-output | 100% | 100% | 408 -> 656.5 | 60.9% | 1057 -> 2507 | 137.2% | 0.0004 -> 0.0005 | 0 |
| edge-code-not-compressed | terse-output | 100% | 100% | 852.5 -> 1012 | 18.7% | 1049.5 -> 2502.5 | 138.4% | 0.0006 -> 0.0007 | 0 |
| user-asks-brief-stash | terse-output | 100% | 100% | 101.5 -> 163 | 60.6% | 997 -> 2449.5 | 145.7% | 0.0002 -> 0.0002 | 0 |
| user-turns-on-terse | terse-output | 100% | 100% | 339.5 -> 267.5 | -21.2% | 1014.5 -> 2469 | 143.4% | 0.0004 -> 0.0003 | 0 |

**Overall:** pass rate 86.7% -> 100.0%, total output tokens 18701 -> 27254 (45.7%), total input tokens 30943 -> 74511 (140.8%), agent cost $0.0155 -> $0.0185 (19.3%).

Input tokens include cached prompt tokens (system prompt, tool definitions and, in the skill arm, the injected skill text).
