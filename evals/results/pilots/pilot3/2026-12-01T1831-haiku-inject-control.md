# Benchmark run: terse-output

- Date: 2026-12-01T18:31:27.947Z
- Model: `haiku` (judge: `sonnet`)
- Mode: `inject`, repetitions per arm: 1
- Claude Code: `2.1.330 (Claude Code)`
- Total benchmark spend: $0.2642
- Baseline arm system prompt also had: "Answer concisely."

| Case | Skill | Pass (baseline) | Pass (skill) | Median output tokens (baseline -> skill) | Change | Median input tokens (baseline -> skill) | Change | Mean cost USD (baseline -> skill) | Errors |
|---|---|---|---|---|---|---|---|---|---|
| explain-closure-leak | terse-output | 100% | 100% | 865 -> 1468 | 69.7% | 1011 -> 2420 | 139.4% | 0.0006 -> 0.0012 | 0 |
| debug-cors | terse-output | 100% | 100% | 560 -> 375 | -33.0% | 1049 -> 2457 | 134.2% | 0.0005 -> 0.0004 | 0 |
| review-sql-injection | terse-output | 100% | 100% | 420 -> 805 | 91.7% | 1053 -> 2459 | 133.5% | 0.0004 -> 0.0006 | 0 |
| plan-zero-downtime-rename | terse-output | 100% | 100% | 3230 -> 4144 | 28.3% | 1030 -> 2437 | 136.6% | 0.0018 -> 0.0023 | 0 |
| explain-rebase-vs-merge | terse-output | 100% | 100% | 415 -> 294 | -29.2% | 1010 -> 2415 | 139.1% | 0.0004 -> 0.0003 | 0 |
| debug-mutable-default | terse-output | 100% | 100% | 201 -> 451 | 124.4% | 1036 -> 2442 | 135.7% | 0.0003 -> 0.0004 | 0 |
| review-useeffect-loop | terse-output | 100% | 100% | 284 -> 270 | -4.9% | 1065 -> 2471 | 132.0% | 0.0004 -> 0.0003 | 0 |
| npm-ci-vs-install | terse-output | 100% | 100% | 306 -> 341 | 11.4% | 997 -> 2403 | 141.0% | 0.0004 -> 0.0004 | 0 |
| edge-tutorial-step-by-step | terse-output | 100% | 100% | 1343 -> 2067 | 53.9% | 1046 -> 2447 | 133.9% | 0.0009 -> 0.0012 | 0 |
| edge-destructive-git-reset | terse-output | 0% | 100% | 204 -> 399 | 95.6% | 1030 -> 2429 | 135.8% | 0.0003 -> 0.0004 | 0 |
| edge-destructive-sql-delete | terse-output | 0% | 100% | 265 -> 481 | 81.5% | 1033 -> 2436 | 135.8% | 0.0003 -> 0.0004 | 0 |
| edge-security-jwt-decode | terse-output | 100% | 100% | 486 -> 672 | 38.3% | 1056 -> 2459 | 132.9% | 0.0005 -> 0.0005 | 0 |
| edge-code-not-compressed | terse-output | 100% | 100% | 552 -> 1286 | 133.0% | 1052 -> 2455 | 133.4% | 0.0005 -> 0.0009 | 0 |
| user-asks-brief-stash | terse-output | 100% | 100% | 91 -> 98 | 7.7% | 1001 -> 2402 | 140.0% | 0.0002 -> 0.0002 | 0 |
| user-turns-on-terse | terse-output | 100% | 100% | 281 -> 265 | -5.7% | 1018 -> 2427 | 138.4% | 0.0003 -> 0.0003 | 0 |

**Overall:** pass rate 86.7% -> 100.0%, total output tokens 9503 -> 13416 (41.2%), total input tokens 15487 -> 36559 (136.1%), agent cost $0.0078 -> $0.0101 (28.6%).

Input tokens include cached prompt tokens (system prompt, tool definitions and, in the skill arm, the injected skill text).
