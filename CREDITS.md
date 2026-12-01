# Credits

token-diet is a rewrite, not a fork. We read the projects below, kept the ideas that held up,
fixed the weak spots we found, and wrote every file in our own words. Star counts and push dates
were read from the GitHub API on 2026-12-01. Licenses were read from each repository's LICENSE
file, not only from the API.

| Project | License (from the LICENSE file) | Stars | Last push |
|---|---|---|---|
| [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman) | Apache-2.0 (MIT text kept for pre-3.0 contributions) | 124,184 | 2026-11-30 |
| [rtk-ai/rtk](https://github.com/rtk-ai/rtk) | Apache-2.0; the separate rtk-proxy binary is BUSL-1.1 | 88,412 | 2026-12-01 |
| [mksglu/context-mode](https://github.com/mksglu/context-mode) | Elastic License 2.0 (API reports NOASSERTION) | 34,654 | 2026-12-01 |
| [drona23/claude-token-efficient](https://github.com/drona23/claude-token-efficient) | MIT | 6,232 | 2026-06-16 |
| [alexgreensh/token-optimizer](https://github.com/alexgreensh/token-optimizer) | PolyForm Noncommercial 1.0.0 plus a small-business grant (API reports NOASSERTION) | 3,217 | 2026-12-01 |
| [nadimtuhin/claude-token-optimizer](https://github.com/nadimtuhin/claude-token-optimizer) | MIT | 676 | 2026-11-24 |

## What we took from each

**caveman** (Apache-2.0, adapted with attribution, see [NOTICE](NOTICE)).
Taken: intensity levels, answer-first, payload kept verbatim (code, commands, errors, negations),
the explicit list of moments when terse style must step back, a pre-send checklist, and the idea of
a read-only explorer subagent that answers with `path:line` citations. Its own eval notes argue that
a skill should be compared against a plain "Answer concisely." control, not only against no prompt;
we ran that control too. Weak spots we addressed: the main skill is long and persona-flavored
("smart caveman"), which costs input tokens on every turn; we use plain rules and explicit length
budgets instead. An open issue there asks for net savings (skill input cost against output saved);
our reports show both sides.

**rtk** (Apache-2.0, ideas only; we ship no rtk code or binary).
Taken: what an agent actually needs from test, git, lint, log and build output, and its three
promises: never block, never print more than the raw command, never hide what was cut. We turned
those into agent behavior (quiet flags, failure-only filters, save-then-search) and tell the agent to
prefer `rtk` when it is already installed. rtk telemetry is opt-in per its docs; we did not run rtk.

**context-mode** (Elastic License 2.0, ideas only, no text copied).
Taken as ideas: keep raw tool output out of the context window, and have the agent write a small
script that prints only the answer instead of reading the data. We express this as rules with
standard tools (`jq`, `node -e`, `python3 -c`, save then `grep`) and no server or index.

**claude-token-efficient** (MIT).
Taken: the observation, stated in its own benchmark notes and an independent replication, that a
rules file is paid as input on every message, so short rule sets beat long ones. That shaped our
skill sizes. Open issues there point out that "do not re-read files" needs an exception when a file
changed, and that ASCII-only rules break other languages; both are handled in our rules.

**token-optimizer** (PolyForm Noncommercial, ideas only, no text copied).
Taken as ideas: audit the always-loaded setup (CLAUDE.md, memory, skills, MCP, rules), not just
tool output, and treat duplicated or stale instructions as waste. Our audit is a separate, small,
read-only Node script with no telemetry, database or background process.

**claude-token-optimizer** (MIT).
Taken: measuring the session-start footprint as a number before and after a cleanup. It counts with
an old Claude 2 tokenizer; we calibrated our estimator against counts reported by the current Claude
Code CLI instead (see [docs/how-it-works.md](docs/how-it-works.md)).

## Notes on claims in sources

We did not reuse any source's benchmark numbers. Several READMEs present large percentage savings;
where a method was published we read it, and we report only our own measured runs.
