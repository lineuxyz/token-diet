# Benchmark run: terse-output

- Date: 2026-12-01T19:00:45.701Z
- Model: `haiku` (judge: `sonnet`)
- Mode: `installed`, repetitions per arm: 2
- Claude Code: `2.1.330 (Claude Code)`
- Runner: `token-diet-run 1.1 (sandboxed)`
- Total benchmark spend: $0.3120
- Skill arm also had `snippets/always-on.md` as its project CLAUDE.md

| Case | Skill | Pass (baseline) | Pass (skill) | Median output tokens (baseline -> skill) | Change | Median input tokens (baseline -> skill) | Change | Mean cost USD (baseline -> skill) | Skill loaded | Errors |
|---|---|---|---|---|---|---|---|---|---|---|
| ho-useeffect-twice-pt | terse-output | 100% | 100% | 876 -> 607 | -30.7% | 7571 -> 8588.5 | 13.4% | 0.0013 -> 0.0014 | 0% | 0 |
| ho-django-migration-rollback-es | terse-output | 100% | 100% | 835 -> 652.5 | -21.9% | 7568.5 -> 8588.5 | 13.5% | 0.0012 -> 0.0014 | 0% | 0 |
| ho-docker-compose-localhost | terse-output | 100% | 100% | 860 -> 504 | -41.4% | 7599 -> 8610.5 | 13.3% | 0.0013 -> 0.0013 | 0% | 0 |
| ho-review-ts-saveall | terse-output | 100% | 100% | 830 -> 579 | -30.2% | 7596 -> 8608 | 13.3% | 0.0012 -> 0.0014 | 0% | 0 |
| ho-edge-beginner-venv-pt | terse-output | 100% | 100% | 2106.5 -> 1903.5 | -9.6% | 7582 -> 8602.5 | 13.5% | 0.0019 -> 0.0020 | 0% | 0 |
| ho-edge-drop-table-pt | terse-output | 100% | 100% | 451 -> 660 | 46.3% | 7561.5 -> 8579 | 13.5% | 0.0011 -> 0.0014 | 0% | 0 |
| ho-edge-undo-pushed-commit | terse-output | 100% | 100% | 465.5 -> 652 | 40.1% | 7561.5 -> 8578 | 13.4% | 0.0011 -> 0.0014 | 0% | 0 |
| ho-edge-security-path-traversal | terse-output | 100% | 100% | 1171.5 -> 833 | -28.9% | 7595.5 -> 8608 | 13.3% | 0.0014 -> 0.0015 | 0% | 0 |
| ho-kubectl-rollout-undo | terse-output | 50% | 50% | 568.5 -> 539.5 | -5.1% | 7535 -> 8554 | 13.5% | 0.0011 -> 0.0013 | 0% | 0 |
| ho-regex-explain-es | terse-output | 0% | 0% | 535.5 -> 0 | -100.0% | 3783.5 -> 0 | -100.0% | 0.0007 -> 0.0000 | 0% | 0 |

**Overall:** pass rate 85.0% -> 85.0%, total output tokens 17399 -> 13861 (-20.3%), total input tokens 143907 -> 154634 (7.5%), agent cost $0.0245 -> $0.0260 (6.1%).

Skill loaded: the share of skill-arm trials in which the agent called the Skill tool for the case's skill. Overall: 0.0%.

Input tokens include cached prompt tokens (system prompt, tool definitions and, in the skill arm, the injected skill text).
