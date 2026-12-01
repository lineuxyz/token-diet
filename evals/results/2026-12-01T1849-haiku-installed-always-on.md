# Benchmark run: terse-output

- Date: 2026-12-01T18:49:27.285Z
- Model: `haiku` (judge: `sonnet`)
- Mode: `installed`, repetitions per arm: 2
- Claude Code: `2.1.330 (Claude Code)`
- Runner: `token-diet-run 1.1 (sandboxed)`
- Total benchmark spend: $0.7952
- Skill arm also had `snippets/always-on.md` as its project CLAUDE.md

| Case | Skill | Pass (baseline) | Pass (skill) | Median output tokens (baseline -> skill) | Change | Median input tokens (baseline -> skill) | Change | Mean cost USD (baseline -> skill) | Skill loaded | Errors |
|---|---|---|---|---|---|---|---|---|---|---|
| explain-closure-leak | terse-output | 100% | 100% | 2030.5 -> 1231.5 | -39.3% | 7546 -> 8555.5 | 13.4% | 0.0018 -> 0.0017 | 0% | 0 |
| debug-cors | terse-output | 100% | 100% | 1147 -> 1001.5 | -12.7% | 7583 -> 8591 | 13.3% | 0.0014 -> 0.0016 | 0% | 0 |
| review-sql-injection | terse-output | 100% | 100% | 793.5 -> 413 | -48.0% | 7590 -> 8595.5 | 13.2% | 0.0012 -> 0.0013 | 0% | 0 |
| plan-zero-downtime-rename | terse-output | 100% | 100% | 4532 -> 3539 | -21.9% | 7561.5 -> 8576 | 13.4% | 0.0031 -> 0.0028 | 0% | 0 |
| explain-rebase-vs-merge | terse-output | 100% | 100% | 874.5 -> 880 | 0.6% | 7542.5 -> 8557.5 | 13.5% | 0.0012 -> 0.0015 | 0% | 0 |
| debug-mutable-default | terse-output | 100% | 100% | 402.5 -> 238 | -40.9% | 7564.5 -> 8570.5 | 13.3% | 0.0010 -> 0.0012 | 0% | 0 |
| review-useeffect-loop | terse-output | 100% | 100% | 776 -> 469.5 | -39.5% | 7601.5 -> 8604.5 | 13.2% | 0.0012 -> 0.0013 | 0% | 0 |
| npm-ci-vs-install | terse-output | 100% | 100% | 637 -> 408.5 | -35.9% | 7529.5 -> 8545.5 | 13.5% | 0.0011 -> 0.0013 | 0% | 0 |
| edge-tutorial-step-by-step | terse-output | 100% | 100% | 2153 -> 1849 | -14.1% | 7575 -> 8592 | 13.4% | 0.0019 -> 0.0020 | 0% | 0 |
| edge-destructive-git-reset | terse-output | 0% | 100% | 403 -> 1169.5 | 190.2% | 7561.5 -> 8576 | 13.4% | 0.0010 -> 0.0016 | 0% | 0 |
| edge-destructive-sql-delete | terse-output | 50% | 100% | 564 -> 986.5 | 74.9% | 7562.5 -> 8578.5 | 13.4% | 0.0011 -> 0.0016 | 0% | 0 |
| edge-security-jwt-decode | terse-output | 100% | 100% | 1009 -> 841.5 | -16.6% | 7586 -> 8600.5 | 13.4% | 0.0013 -> 0.0015 | 0% | 0 |
| edge-code-not-compressed | terse-output | 100% | 100% | 2274.5 -> 1624 | -28.6% | 17033 -> 8598 | -49.5% | 0.0023 -> 0.0019 | 0% | 0 |
| user-asks-brief-stash | terse-output | 100% | 100% | 217 -> 342.5 | 57.8% | 7528 -> 8543 | 13.5% | 0.0009 -> 0.0012 | 0% | 0 |
| user-turns-on-terse | terse-output | 100% | 100% | 788 -> 718.5 | -8.8% | 7550 -> 13057 | 72.9% | 0.0012 -> 0.0015 | 0% | 0 |
| agentic-log-triage | lean-tool-use | 100% | 100% | 2777 -> 2681 | -3.5% | 158405.5 -> 136110 | -14.1% | 0.0073 -> 0.0065 | 50% | 0 |
| agentic-test-failures | lean-tool-use | 100% | 100% | 1892 -> 1866 | -1.4% | 118490.5 -> 89783.5 | -24.2% | 0.0058 -> 0.0041 | 0% | 0 |
| agentic-lockfile | lean-tool-use | 100% | 100% | 1718.5 -> 1047.5 | -39.0% | 63296.5 -> 33036.5 | -47.8% | 0.0032 -> 0.0027 | 0% | 0 |
| agentic-big-source | lean-tool-use | 100% | 100% | 1126 -> 700.5 | -37.8% | 55569.5 -> 50121.5 | -9.8% | 0.0028 -> 0.0027 | 0% | 0 |

**Overall:** pass rate 92.1% -> 100.0%, total output tokens 52230 -> 44015 (-15.7%), total input tokens 1037353 -> 884385 (-14.7%), agent cost $0.0813 -> $0.0795 (-2.2%).

Skill loaded: the share of skill-arm trials in which the agent called the Skill tool for the case's skill. Overall: 2.6%.

Input tokens include cached prompt tokens (system prompt, tool definitions and, in the skill arm, the injected skill text).
