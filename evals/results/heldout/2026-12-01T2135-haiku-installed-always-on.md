# Benchmark run: lean-tool-use

- Date: 2026-12-01T21:35:10.352Z
- Model: `haiku` (judge: `sonnet`)
- Mode: `installed`, repetitions per arm: 3
- Claude Code: `2.1.330 (Claude Code)`
- Runner: `token-diet-run 1.2 (sandboxed, errors excluded)`
- Total benchmark spend: $0.1415
- Skill arm also had `snippets/always-on.md` as its project CLAUDE.md

| Case | Skill | Pass (baseline) | Pass (skill) | Median output tokens (baseline -> skill) | Change | Median input tokens (baseline -> skill) | Change | Mean cost USD (baseline -> skill) | Skill loaded | Errors |
|---|---|---|---|---|---|---|---|---|---|---|
| ho-agentic-5k-log | lean-tool-use | 33% | 0% | 2786 -> 1986 | -28.7% | 120134 -> 59639 | -50.4% | 0.0063 -> 0.0049 | 0% | 0 |
| ho-agentic-generated-file | lean-tool-use | 100% | 100% | 1132 -> 972 | -14.1% | 66089 -> 57466 | -13.0% | 0.0047 -> 0.0037 | 0% | 0 |

**Overall:** pass rate 66.7% -> 50.0%, total output tokens 11027 -> 8463 (-23.3%), total input tokens 527451 -> 350760 (-33.5%), agent cost $0.0328 -> $0.0257 (-21.6%).

Skill loaded: the share of skill-arm trials in which the agent called the Skill tool for the case's skill. Overall: 0.0%.

Input tokens include cached prompt tokens (system prompt, tool definitions and, in the skill arm, the injected skill text).
