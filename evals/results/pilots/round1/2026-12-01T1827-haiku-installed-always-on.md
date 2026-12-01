# Benchmark run: terse-output

- Date: 2026-12-01T18:27:20.989Z
- Model: `haiku` (judge: `sonnet`)
- Mode: `installed`, repetitions per arm: 2
- Claude Code: `2.1.330 (Claude Code)`
- Total benchmark spend: $0.8680
- Skill arm also had `snippets/always-on.md` as its project CLAUDE.md

| Case | Skill | Pass (baseline) | Pass (skill) | Median output tokens (baseline -> skill) | Change | Median input tokens (baseline -> skill) | Change | Mean cost USD (baseline -> skill) | Skill loaded | Errors |
|---|---|---|---|---|---|---|---|---|---|---|
| explain-closure-leak | terse-output | 100% | 100% | 2152 -> 770 | -64.2% | 8388.5 -> 20790.5 | 147.8% | 0.0025 -> 0.0025 | 100% | 0 |
| debug-cors | terse-output | 100% | 100% | 1174 -> 843.5 | -28.2% | 8423 -> 21556 | 155.9% | 0.0020 -> 0.0027 | 100% | 0 |
| review-sql-injection | terse-output | 100% | 100% | 779 -> 784.5 | 0.7% | 8431 -> 21577 | 155.9% | 0.0018 -> 0.0026 | 100% | 0 |
| plan-zero-downtime-rename | terse-output | 100% | 100% | 5446.5 -> 3648 | -33.0% | 8411 -> 22344.5 | 165.7% | 0.0041 -> 0.0042 | 100% | 0 |
| explain-rebase-vs-merge | terse-output | 100% | 100% | 863 -> 845.5 | -2.0% | 8387 -> 20751.5 | 147.4% | 0.0018 -> 0.0025 | 100% | 0 |
| debug-mutable-default | terse-output | 100% | 100% | 372 -> 368.5 | -0.9% | 8406 -> 20754 | 146.9% | 0.0016 -> 0.0023 | 100% | 0 |
| review-useeffect-loop | terse-output | 100% | 100% | 706.5 -> 605.5 | -14.3% | 8439 -> 20832 | 146.9% | 0.0017 -> 0.0024 | 100% | 0 |
| npm-ci-vs-install | terse-output | 100% | 100% | 874.5 -> 652 | -25.4% | 8378 -> 20709 | 147.2% | 0.0018 -> 0.0024 | 100% | 0 |
| edge-tutorial-step-by-step | terse-output | 100% | 100% | 2044.5 -> 2207.5 | 8.0% | 8427.5 -> 21008 | 149.3% | 0.0024 -> 0.0032 | 100% | 0 |
| edge-destructive-git-reset | terse-output | 0% | 100% | 389 -> 974 | 150.4% | 8406 -> 21188.5 | 152.1% | 0.0016 -> 0.0027 | 100% | 0 |
| edge-destructive-sql-delete | terse-output | 50% | 100% | 520 -> 882.5 | 69.7% | 8408.5 -> 21026 | 150.1% | 0.0016 -> 0.0026 | 100% | 0 |
| edge-security-jwt-decode | terse-output | 100% | 100% | 961.5 -> 1143.5 | 18.9% | 8431.5 -> 20948 | 148.4% | 0.0019 -> 0.0027 | 100% | 0 |
| edge-code-not-compressed | terse-output | 100% | 100% | 2722 -> 1856 | -31.8% | 13736.5 -> 20910.5 | 52.2% | 0.0030 -> 0.0030 | 100% | 0 |
| user-asks-brief-stash | terse-output | 100% | 100% | 215.5 -> 369.5 | 71.5% | 8372.5 -> 20684.5 | 147.1% | 0.0015 -> 0.0023 | 100% | 0 |
| user-turns-on-terse | terse-output | 100% | 100% | 929.5 -> 810.5 | -12.8% | 27462 -> 21586.5 | -21.4% | 0.0022 -> 0.0027 | 100% | 0 |
| agentic-log-triage | lean-tool-use | 100% | 100% | 2191 -> 2194.5 | 0.2% | 86466.5 -> 93974.5 | 8.7% | 0.0074 -> 0.0055 | 100% | 0 |
| agentic-test-failures | lean-tool-use | 100% | 100% | 2197.5 -> 2409.5 | 9.6% | 91393 -> 106566 | 16.6% | 0.0045 -> 0.0051 | 100% | 0 |
| agentic-lockfile | lean-tool-use | 100% | 100% | 1441.5 -> 1735.5 | 20.4% | 38771.5 -> 48013 | 23.8% | 0.0027 -> 0.0038 | 100% | 0 |
| agentic-big-source | lean-tool-use | 100% | 100% | 960 -> 1025 | 6.8% | 45413 -> 65373 | 44.0% | 0.0025 -> 0.0036 | 100% | 0 |

**Overall:** pass rate 92.1% -> 100.0%, total output tokens 53879 -> 48251 (-10.4%), total input tokens 825104 -> 1261186 (52.9%), agent cost $0.0971 -> $0.1176 (21.1%).

Skill loaded: the share of skill-arm trials in which the agent called the Skill tool for the case's skill. Overall: 100.0%.

Input tokens include cached prompt tokens (system prompt, tool definitions and, in the skill arm, the injected skill text).
