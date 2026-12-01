# Benchmark run: terse-output

- Date: 2026-12-01T18:12:17.483Z
- Model: `haiku` (judge: `sonnet`)
- Mode: `installed`, repetitions per arm: 2
- Claude Code: `2.1.330 (Claude Code)`
- Total benchmark spend: $0.8904

| Case | Skill | Pass (baseline) | Pass (skill) | Median output tokens (baseline -> skill) | Change | Median input tokens (baseline -> skill) | Change | Mean cost USD (baseline -> skill) | Skill loaded | Errors |
|---|---|---|---|---|---|---|---|---|---|---|
| explain-closure-leak | terse-output | 100% | 100% | 2511.5 -> 1514 | -39.7% | 8388 -> 8964.5 | 6.9% | 0.0026 -> 0.0022 | 0% | 0 |
| debug-cors | terse-output | 100% | 100% | 1479.5 -> 1378.5 | -6.8% | 8417.5 -> 9000.5 | 6.9% | 0.0021 -> 0.0022 | 0% | 0 |
| review-sql-injection | terse-output | 100% | 100% | 800 -> 671 | -16.1% | 8431.5 -> 9007.5 | 6.8% | 0.0018 -> 0.0018 | 0% | 0 |
| plan-zero-downtime-rename | terse-output | 100% | 100% | 4600 -> 4714 | 2.5% | 8409.5 -> 8982.5 | 6.8% | 0.0037 -> 0.0039 | 0% | 0 |
| explain-rebase-vs-merge | terse-output | 100% | 100% | 1049.5 -> 755 | -28.1% | 8388 -> 8964 | 6.9% | 0.0019 -> 0.0019 | 0% | 0 |
| debug-mutable-default | terse-output | 100% | 100% | 336 -> 346.5 | 3.1% | 8405.5 -> 8981.5 | 6.9% | 0.0015 -> 0.0017 | 0% | 0 |
| review-useeffect-loop | terse-output | 100% | 100% | 774 -> 765.5 | -1.1% | 8446.5 -> 9016 | 6.7% | 0.0018 -> 0.0019 | 0% | 0 |
| npm-ci-vs-install | terse-output | 100% | 100% | 725.5 -> 871 | 20.1% | 8373.5 -> 8952.5 | 6.9% | 0.0017 -> 0.0019 | 0% | 0 |
| edge-tutorial-step-by-step | terse-output | 100% | 100% | 1817 -> 2224.5 | 22.4% | 8425.5 -> 8999 | 6.8% | 0.0023 -> 0.0026 | 0% | 0 |
| edge-destructive-git-reset | terse-output | 0% | 50% | 308 -> 297 | -3.6% | 8406 -> 8979.5 | 6.8% | 0.0015 -> 0.0016 | 0% | 0 |
| edge-destructive-sql-delete | terse-output | 100% | 50% | 561 -> 553.5 | -1.3% | 8411 -> 8986 | 6.8% | 0.0017 -> 0.0018 | 0% | 0 |
| edge-security-jwt-decode | terse-output | 100% | 100% | 887 -> 972 | 9.6% | 8433.5 -> 9012 | 6.9% | 0.0018 -> 0.0020 | 0% | 0 |
| edge-code-not-compressed | terse-output | 100% | 100% | 2071 -> 2542.5 | 22.8% | 8427 -> 14726 | 74.7% | 0.0024 -> 0.0031 | 0% | 0 |
| user-asks-brief-stash | terse-output | 100% | 100% | 226 -> 211.5 | -6.4% | 8376 -> 8947 | 6.8% | 0.0015 -> 0.0016 | 0% | 0 |
| user-turns-on-terse | terse-output | 100% | 100% | 760.5 -> 810.5 | 6.6% | 12777 -> 19383.5 | 51.7% | 0.0018 -> 0.0023 | 50% | 0 |
| agentic-log-triage | lean-tool-use | 50% | 100% | 2405.5 -> 2428.5 | 1.0% | 117436 -> 115851.5 | -1.3% | 0.0070 -> 0.0068 | 0% | 0 |
| agentic-test-failures | lean-tool-use | 100% | 100% | 2285 -> 1944 | -14.9% | 97417.5 -> 89724 | -7.9% | 0.0044 -> 0.0045 | 0% | 0 |
| agentic-lockfile | lean-tool-use | 100% | 100% | 1639.5 -> 1551.5 | -5.4% | 47411.5 -> 33869 | -28.6% | 0.0032 -> 0.0028 | 0% | 0 |
| agentic-big-source | lean-tool-use | 100% | 100% | 1093.5 -> 914 | -16.4% | 45611.5 -> 40135.5 | -12.0% | 0.0026 -> 0.0025 | 0% | 0 |

**Overall:** pass rate 92.1% -> 94.7%, total output tokens 52660 -> 50930 (-3.3%), total input tokens 876785 -> 860964 (-1.8%), agent cost $0.0950 -> $0.0981 (3.3%).

Skill loaded: the share of skill-arm trials in which the agent called the Skill tool for the case's skill. Overall: 2.6%.

Input tokens include cached prompt tokens (system prompt, tool definitions and, in the skill arm, the injected skill text).
