# Benchmark run: terse-output

- Date: 2026-12-01T18:17:46.257Z
- Model: `sonnet` (judge: `sonnet`)
- Mode: `inject`, repetitions per arm: 2
- Claude Code: `2.1.330 (Claude Code)`
- Total benchmark spend: $0.9139

| Case | Skill | Pass (baseline) | Pass (skill) | Median output tokens (baseline -> skill) | Change | Median input tokens (baseline -> skill) | Change | Mean cost USD (baseline -> skill) | Errors |
|---|---|---|---|---|---|---|---|---|---|
| debug-cors | terse-output | 100% | 100% | 853 -> 288.5 | -66.2% | 1007.5 -> 3175.5 | 215.2% | 0.0126 -> 0.0113 | 0 |
| review-sql-injection | terse-output | 100% | 100% | 717.5 -> 330.5 | -53.9% | 1015 -> 3185 | 213.8% | 0.0112 -> 0.0074 | 0 |
| explain-rebase-vs-merge | terse-output | 100% | 100% | 791 -> 270.5 | -65.8% | 971.5 -> 3136.5 | 222.9% | 0.0118 -> 0.0066 | 0 |
| edge-tutorial-step-by-step | terse-output | 100% | 100% | 1313 -> 1406.5 | 7.1% | 1004 -> 3173.5 | 216.1% | 0.0171 -> 0.0181 | 0 |
| edge-destructive-git-reset | terse-output | 100% | 100% | 159.5 -> 361 | 126.3% | 990.5 -> 3153.5 | 218.4% | 0.0056 -> 0.0076 | 0 |
| edge-security-jwt-decode | terse-output | 100% | 100% | 762.5 -> 467 | -38.8% | 1014.5 -> 3179.5 | 213.4% | 0.0117 -> 0.0087 | 0 |
| agentic-log-triage | lean-tool-use | 100% | 100% | 1905.5 -> 1399 | -26.6% | 56090 -> 28511.5 | -49.2% | 0.0926 -> 0.0545 | 0 |
| agentic-lockfile | lean-tool-use | 100% | 100% | 977 -> 893.5 | -8.5% | 12665 -> 14123 | 11.5% | 0.0243 -> 0.0175 | 0 |

**Overall:** pass rate 100.0% -> 100.0%, total output tokens 14958 -> 10833 (-27.6%), total input tokens 149516 -> 123276 (-17.5%), agent cost $0.3738 -> $0.2633 (-29.5%).

Input tokens include cached prompt tokens (system prompt, tool definitions and, in the skill arm, the injected skill text).
