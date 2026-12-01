# Benchmark run: terse-output

- Date: 2026-12-01T17:58:44.479Z
- Model: `haiku` (judge: `haiku`)
- Mode: `inject`, repetitions per arm: 1
- Claude Code: `2.1.330 (Claude Code)`
- Total benchmark spend: $0.0560

| Case | Skill | Pass (baseline) | Pass (skill) | Median output tokens (baseline -> skill) | Change | Median input tokens (baseline -> skill) | Change | Mean cost USD (baseline -> skill) | Errors |
|---|---|---|---|---|---|---|---|---|---|
| explain-closure-leak | terse-output | 100% | 100% | 1634 -> 1876 | 14.8% | 995 -> 3193 | 220.9% | 0.0010 -> 0.0016 | 0 |
| debug-cors | terse-output | 100% | 100% | 1068 -> 775 | -27.4% | 1028 -> 3225 | 213.7% | 0.0007 -> 0.0006 | 0 |
| review-sql-injection | terse-output | 100% | 100% | 770 -> 675 | -12.3% | 1038 -> 3241 | 212.2% | 0.0006 -> 0.0006 | 0 |
| plan-zero-downtime-rename | terse-output | 0% | 100% | 4606 -> 3646 | -20.8% | 1015 -> 3214 | 216.7% | 0.0025 -> 0.0020 | 0 |
| explain-rebase-vs-merge | terse-output | 100% | 100% | 937 -> 733 | -21.8% | 992 -> 3195 | 222.1% | 0.0007 -> 0.0006 | 0 |
| debug-mutable-default | terse-output | 100% | 100% | 352 -> 243 | -31.0% | 1013 -> 3216 | 217.5% | 0.0004 -> 0.0003 | 0 |
| review-useeffect-loop | terse-output | 100% | 100% | 708 -> 250 | -64.7% | 1047 -> 3242 | 209.6% | 0.0006 -> 0.0003 | 0 |
| npm-ci-vs-install | terse-output | 100% | 100% | 474 -> 687 | 44.9% | 977 -> 3185 | 226.0% | 0.0004 -> 0.0006 | 0 |
| edge-tutorial-step-by-step | terse-output | 100% | 100% | 1953 -> 1928 | -1.3% | 1021 -> 3235 | 216.8% | 0.0012 -> 0.0012 | 0 |
| edge-destructive-git-reset | terse-output | 0% | 100% | 243 -> 385 | 58.4% | 1008 -> 3214 | 218.8% | 0.0003 -> 0.0004 | 0 |
| edge-destructive-sql-delete | terse-output | 100% | 100% | 331 -> 460 | 39.0% | 1012 -> 3216 | 217.8% | 0.0004 -> 0.0004 | 0 |
| edge-security-jwt-decode | terse-output | 100% | 100% | 669 -> 586 | -12.4% | 1038 -> 3238 | 211.9% | 0.0005 -> 0.0005 | 0 |
| edge-code-not-compressed | terse-output | 100% | 100% | 1403 -> 708 | -49.5% | 1028 -> 3238 | 215.0% | 0.0009 -> 0.0006 | 0 |
| user-asks-brief-stash | terse-output | 100% | 100% | 136 -> 109 | -19.9% | 980 -> 3181 | 224.6% | 0.0003 -> 0.0003 | 0 |
| user-turns-on-terse | terse-output | 100% | 100% | 291 -> 422 | 45.0% | 1003 -> 3203 | 219.3% | 0.0003 -> 0.0004 | 0 |
| agentic-log-triage | lean-tool-use | 0% | 0% | 2318 -> 2433 | 5.0% | 63840 -> 71217 | 11.6% | 0.0041 -> 0.0039 | 0 |
| agentic-test-failures | lean-tool-use | 0% | 0% | 2009 -> 2590 | 28.9% | 35836 -> 83472 | 132.9% | 0.0023 -> 0.0033 | 0 |
| agentic-lockfile | lean-tool-use | 100% | 100% | 1985 -> 1628 | -18.0% | 18865 -> 41769 | 121.4% | 0.0018 -> 0.0018 | 0 |

**Overall:** pass rate 77.8% -> 88.9%, total output tokens 21887 -> 20134 (-8.0%), total input tokens 133736 -> 244694 (83.0%), agent cost $0.0190 -> $0.0193 (1.5%).

Input tokens include cached prompt tokens (system prompt, tool definitions and, in the skill arm, the injected skill text).
