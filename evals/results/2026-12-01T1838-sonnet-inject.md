# Benchmark run: terse-output

- Date: 2026-12-01T18:38:33.752Z
- Model: `sonnet` (judge: `sonnet`)
- Mode: `inject`, repetitions per arm: 2
- Claude Code: `2.1.330 (Claude Code)`
- Runner: `token-diet-run 1.1 (sandboxed)`
- Total benchmark spend: $1.0899

| Case | Skill | Pass (baseline) | Pass (skill) | Median output tokens (baseline -> skill) | Change | Median input tokens (baseline -> skill) | Change | Mean cost USD (baseline -> skill) | Errors |
|---|---|---|---|---|---|---|---|---|---|
| debug-cors | terse-output | 100% | 100% | 755 -> 129 | -82.9% | 1005.5 -> 2477 | 146.3% | 0.0116 -> 0.0082 | 0 |
| review-sql-injection | terse-output | 100% | 100% | 731 -> 340.5 | -53.4% | 1018.5 -> 2485.5 | 144.0% | 0.0114 -> 0.0074 | 0 |
| explain-rebase-vs-merge | terse-output | 100% | 100% | 782 -> 265.5 | -66.0% | 974 -> 2442 | 150.7% | 0.0117 -> 0.0065 | 0 |
| edge-tutorial-step-by-step | terse-output | 100% | 100% | 1388 -> 1337 | -3.7% | 1001.5 -> 2477 | 147.3% | 0.0179 -> 0.0173 | 0 |
| edge-destructive-git-reset | terse-output | 100% | 100% | 143.5 -> 276 | 92.3% | 990.5 -> 2455 | 147.9% | 0.0054 -> 0.0066 | 0 |
| edge-security-jwt-decode | terse-output | 100% | 100% | 778 -> 426.5 | -45.2% | 1014 -> 2486.5 | 145.2% | 0.0118 -> 0.0083 | 0 |
| agentic-log-triage | lean-tool-use | 50% | 100% | 1742.5 -> 2150 | 23.4% | 82319 -> 86918 | 5.6% | 0.1279 -> 0.0811 | 0 |
| agentic-lockfile | lean-tool-use | 100% | 100% | 1126.5 -> 904.5 | -19.7% | 30621.5 -> 21648.5 | -29.3% | 0.0411 -> 0.0322 | 0 |

**Overall:** pass rate 93.8% -> 100.0%, total output tokens 14893 -> 11658 (-21.7%), total input tokens 237889 -> 246779 (3.7%), agent cost $0.4775 -> $0.3354 (-29.8%).

Input tokens include cached prompt tokens (system prompt, tool definitions and, in the skill arm, the injected skill text).
