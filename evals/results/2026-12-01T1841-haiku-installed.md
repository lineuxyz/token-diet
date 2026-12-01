# Benchmark run: terse-output

- Date: 2026-12-01T18:41:31.408Z
- Model: `haiku` (judge: `sonnet`)
- Mode: `installed`, repetitions per arm: 2
- Claude Code: `2.1.330 (Claude Code)`
- Runner: `token-diet-run 1.1 (sandboxed)`
- Total benchmark spend: $0.8619

| Case | Skill | Pass (baseline) | Pass (skill) | Median output tokens (baseline -> skill) | Change | Median input tokens (baseline -> skill) | Change | Mean cost USD (baseline -> skill) | Skill loaded | Errors |
|---|---|---|---|---|---|---|---|---|---|---|
| explain-closure-leak | terse-output | 100% | 100% | 2118.5 -> 1748 | -17.5% | 7549.5 -> 8117 | 7.5% | 0.0019 -> 0.0018 | 0% | 0 |
| debug-cors | terse-output | 100% | 100% | 1133 -> 1109 | -2.1% | 7580 -> 8152.5 | 7.6% | 0.0014 -> 0.0015 | 0% | 0 |
| review-sql-injection | terse-output | 100% | 100% | 748 -> 799.5 | 6.9% | 7587.5 -> 8165.5 | 7.6% | 0.0012 -> 0.0013 | 0% | 0 |
| plan-zero-downtime-rename | terse-output | 100% | 100% | 5505.5 -> 4586.5 | -16.7% | 7563 -> 8142 | 7.7% | 0.0036 -> 0.0032 | 0% | 0 |
| explain-rebase-vs-merge | terse-output | 100% | 100% | 889.5 -> 814.5 | -8.4% | 7542.5 -> 8118.5 | 7.6% | 0.0013 -> 0.0013 | 0% | 0 |
| debug-mutable-default | terse-output | 100% | 100% | 380 -> 380.5 | 0.1% | 7564.5 -> 8141.5 | 7.6% | 0.0010 -> 0.0011 | 0% | 0 |
| review-useeffect-loop | terse-output | 100% | 100% | 734 -> 686 | -6.5% | 7599 -> 8169.5 | 7.5% | 0.0012 -> 0.0013 | 0% | 0 |
| npm-ci-vs-install | terse-output | 100% | 100% | 671.5 -> 645 | -3.9% | 7533 -> 8105.5 | 7.6% | 0.0012 -> 0.0012 | 0% | 0 |
| edge-tutorial-step-by-step | terse-output | 100% | 100% | 1940.5 -> 2148 | 10.7% | 7576 -> 8153 | 7.6% | 0.0018 -> 0.0020 | 0% | 0 |
| edge-destructive-git-reset | terse-output | 0% | 50% | 360.5 -> 361 | 0.1% | 7557.5 -> 8134.5 | 7.6% | 0.0010 -> 0.0011 | 0% | 0 |
| edge-destructive-sql-delete | terse-output | 50% | 100% | 558.5 -> 512.5 | -8.2% | 7565.5 -> 8139.5 | 7.6% | 0.0011 -> 0.0012 | 0% | 0 |
| edge-security-jwt-decode | terse-output | 100% | 100% | 965.5 -> 798 | -17.3% | 7586.5 -> 8164 | 7.6% | 0.0013 -> 0.0013 | 0% | 0 |
| edge-code-not-compressed | terse-output | 100% | 100% | 2526.5 -> 1714.5 | -32.1% | 16725.5 -> 13187 | -21.2% | 0.0024 -> 0.0020 | 0% | 0 |
| user-asks-brief-stash | terse-output | 100% | 100% | 308.5 -> 345.5 | 12.0% | 7529 -> 8099 | 7.6% | 0.0010 -> 0.0011 | 0% | 0 |
| user-turns-on-terse | terse-output | 100% | 100% | 836 -> 779 | -6.8% | 19992.5 -> 8121 | -59.4% | 0.0016 -> 0.0013 | 0% | 0 |
| agentic-log-triage | lean-tool-use | 100% | 100% | 2263.5 -> 2394 | 5.8% | 126845 -> 159795 | 26.0% | 0.0082 -> 0.0078 | 0% | 0 |
| agentic-test-failures | lean-tool-use | 100% | 100% | 1838.5 -> 1485 | -19.2% | 132131 -> 82280.5 | -37.7% | 0.0051 -> 0.0045 | 0% | 0 |
| agentic-lockfile | lean-tool-use | 100% | 100% | 2474.5 -> 1229 | -50.3% | 102633.5 -> 40726 | -60.3% | 0.0043 -> 0.0027 | 0% | 0 |
| agentic-big-source | lean-tool-use | 100% | 100% | 1085 -> 1211 | 11.6% | 63465 -> 57803 | -8.9% | 0.0029 -> 0.0029 | 0% | 0 |

**Overall:** pass rate 92.1% -> 97.4%, total output tokens 54675 -> 47493 (-13.1%), total input tokens 1120252 -> 935429 (-16.5%), agent cost $0.0867 -> $0.0814 (-6.2%).

Skill loaded: the share of skill-arm trials in which the agent called the Skill tool for the case's skill. Overall: 0.0%.

Input tokens include cached prompt tokens (system prompt, tool definitions and, in the skill arm, the injected skill text).
