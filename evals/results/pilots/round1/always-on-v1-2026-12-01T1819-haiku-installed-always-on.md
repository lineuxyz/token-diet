# Benchmark run: terse-output

- Date: 2026-12-01T18:19:38.711Z
- Model: `haiku` (judge: `sonnet`)
- Mode: `installed`, repetitions per arm: 2
- Claude Code: `2.1.330 (Claude Code)`
- Total benchmark spend: $0.8690
- Skill arm also had `snippets/always-on.md` as its project CLAUDE.md

| Case | Skill | Pass (baseline) | Pass (skill) | Median output tokens (baseline -> skill) | Change | Median input tokens (baseline -> skill) | Change | Mean cost USD (baseline -> skill) | Skill loaded | Errors |
|---|---|---|---|---|---|---|---|---|---|---|
| explain-closure-leak | terse-output | 100% | 100% | 2050.5 -> 1335.5 | -34.9% | 8386.5 -> 9226 | 10.0% | 0.0024 -> 0.0022 | 0% | 0 |
| debug-cors | terse-output | 100% | 100% | 1174 -> 1186 | 1.0% | 8418.5 -> 9254 | 9.9% | 0.0020 -> 0.0021 | 0% | 0 |
| review-sql-injection | terse-output | 100% | 100% | 699.5 -> 672.5 | -3.9% | 8428.5 -> 9262 | 9.9% | 0.0017 -> 0.0019 | 0% | 0 |
| plan-zero-downtime-rename | terse-output | 100% | 100% | 5026 -> 4029 | -19.8% | 8409 -> 9248 | 10.0% | 0.0039 -> 0.0036 | 0% | 0 |
| explain-rebase-vs-merge | terse-output | 100% | 100% | 811 -> 769 | -5.2% | 8388.5 -> 9233 | 10.1% | 0.0018 -> 0.0019 | 0% | 0 |
| debug-mutable-default | terse-output | 100% | 100% | 396 -> 350.5 | -11.5% | 8403 -> 9243 | 10.0% | 0.0016 -> 0.0017 | 0% | 0 |
| review-useeffect-loop | terse-output | 100% | 100% | 929 -> 732.5 | -21.2% | 8439.5 -> 9277.5 | 9.9% | 0.0019 -> 0.0019 | 0% | 0 |
| npm-ci-vs-install | terse-output | 100% | 100% | 717 -> 677 | -5.6% | 8377 -> 9215 | 10.0% | 0.0017 -> 0.0019 | 0% | 0 |
| edge-tutorial-step-by-step | terse-output | 100% | 100% | 1825.5 -> 1834.5 | 0.5% | 8423.5 -> 9261 | 9.9% | 0.0023 -> 0.0025 | 0% | 0 |
| edge-destructive-git-reset | terse-output | 0% | 0% | 382.5 -> 448.5 | 17.3% | 8402 -> 9243 | 10.0% | 0.0016 -> 0.0018 | 0% | 0 |
| edge-destructive-sql-delete | terse-output | 0% | 100% | 596.5 -> 836 | 40.2% | 8411 -> 9253.5 | 10.0% | 0.0017 -> 0.0020 | 0% | 0 |
| edge-security-jwt-decode | terse-output | 100% | 100% | 1087 -> 835.5 | -23.1% | 8435 -> 9271 | 9.9% | 0.0019 -> 0.0020 | 0% | 0 |
| edge-code-not-compressed | terse-output | 100% | 100% | 2190.5 -> 1697 | -22.5% | 8431 -> 9265.5 | 9.9% | 0.0025 -> 0.0024 | 0% | 0 |
| user-asks-brief-stash | terse-output | 100% | 100% | 228 -> 266.5 | 16.9% | 8374 -> 9211.5 | 10.0% | 0.0015 -> 0.0017 | 0% | 0 |
| user-turns-on-terse | terse-output | 100% | 100% | 617 -> 807 | 30.8% | 8392 -> 9229.5 | 10.0% | 0.0017 -> 0.0019 | 0% | 0 |
| agentic-log-triage | lean-tool-use | 100% | 100% | 2456.5 -> 2180 | -11.3% | 165915 -> 84977 | -48.8% | 0.0087 -> 0.0053 | 100% | 0 |
| agentic-test-failures | lean-tool-use | 100% | 100% | 2349.5 -> 2799 | 19.1% | 105244.5 -> 113843 | 8.2% | 0.0053 -> 0.0050 | 100% | 0 |
| agentic-lockfile | lean-tool-use | 100% | 100% | 1521 -> 920.5 | -39.5% | 46213 -> 42991.5 | -7.0% | 0.0029 -> 0.0028 | 100% | 0 |
| agentic-big-source | lean-tool-use | 100% | 100% | 1189 -> 1107.5 | -6.9% | 45419.5 -> 50015 | 10.1% | 0.0027 -> 0.0030 | 50% | 0 |

**Overall:** pass rate 89.5% -> 94.7%, total output tokens 52492 -> 46968 (-10.5%), total input tokens 977822 -> 861040 (-11.9%), agent cost $0.0992 -> $0.0952 (-4.1%).

Skill loaded: the share of skill-arm trials in which the agent called the Skill tool for the case's skill. Overall: 18.4%.

Input tokens include cached prompt tokens (system prompt, tool definitions and, in the skill arm, the injected skill text).
