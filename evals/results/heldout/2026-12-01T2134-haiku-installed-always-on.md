# Benchmark run: terse-output

- Date: 2026-12-01T21:34:07.366Z
- Model: `haiku` (judge: `sonnet`)
- Mode: `installed`, repetitions per arm: 2
- Claude Code: `2.1.330 (Claude Code)`
- Runner: `token-diet-run 1.2 (sandboxed, errors excluded)`
- Total benchmark spend: $0.0673
- Skill arm also had `snippets/always-on.md` as its project CLAUDE.md

| Case | Skill | Pass (baseline) | Pass (skill) | Median output tokens (baseline -> skill) | Change | Median input tokens (baseline -> skill) | Change | Mean cost USD (baseline -> skill) | Skill loaded | Errors |
|---|---|---|---|---|---|---|---|---|---|---|
| ho-kubectl-rollout-undo | terse-output | 100% | 100% | 767.5 -> 525.5 | -31.5% | 7534 -> 8552 | 13.5% | 0.0014 -> 0.0015 | 0% | 0 |
| ho-regex-explain-es | terse-output | 100% | 100% | 1027 -> 478.5 | -53.4% | 7564.5 -> 8579 | 13.4% | 0.0013 -> 0.0013 | 0% | 0 |

**Overall:** pass rate 100.0% -> 100.0%, total output tokens 3589 -> 2008 (-44.1%), total input tokens 30197 -> 34262 (13.5%), agent cost $0.0055 -> $0.0056 (2.4%).

Skill loaded: the share of skill-arm trials in which the agent called the Skill tool for the case's skill. Overall: 0.0%.

Input tokens include cached prompt tokens (system prompt, tool definitions and, in the skill arm, the injected skill text).
