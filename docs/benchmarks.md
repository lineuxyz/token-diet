# Benchmarks

English | [Português](benchmarks.pt-BR.md) | [Español](benchmarks.es.md)

Every number here comes from a result file committed in [`evals/results/`](../evals/results).
Group totals are produced by `node evals/group-stats.mjs <file>`; per-case tables are the `.md`
file next to each JSON.

## Short version

- **terse-output** cut output tokens on everyday dev questions by 25.8% on Claude Haiku and 67.6%
  on Claude Sonnet. On Haiku it passed all 15 edge-case trials, including every destructive-command
  warning; the baseline passed 9 of 15.
- A plain "Answer concisely." system prompt produced **shorter** answers than terse-output on the
  same questions (the skill's answers were 40.5% longer), but dropped the data-loss warning in 4 of
  10 edge-case trials. What terse-output adds over a one-line prompt is the exceptions, not extra
  compression.
- **lean-tool-use** did not reduce input tokens on Haiku in the final run (+25.6% on four tool-using
  cases). On Sonnet it cut the CLI-reported cost of two tool-using cases by 32.9% with input tokens
  down 3.9%. With two or three repetitions, the run-to-run noise on these cases is as large as the
  effect; treat the agentic results as weak evidence.
- Installed as plain skills, neither skill was loaded by the agent on its own (0 of 38 trials).
  The compact always-on snippet in `snippets/always-on.md` is how the rules reach every session.
- The **context-audit** estimator had a median error of 4.3% against real token counts on ten held-out
  files; chars/4 was 34% low. See [how-it-works.md](how-it-works.md#token-estimate).

## Setup

| | |
|---|---|
| Runner | `evals/run.mjs` (kit runner extended for multi-skill packs), `token-diet-run 1.1 (sandboxed)` |
| Host | Claude Code CLI 2.1.330, `claude -p`, no user settings (`--setting-sources project`), no MCP |
| Models | the `haiku` and `sonnet` aliases of Claude Code on 2026-12-01 |
| Judge | Sonnet, strict rubric per check, JSON verdict |
| Sandbox | every run passes `sandbox.enabled`, `autoMemoryEnabled: false`; agentic cases use `--permission-mode acceptEdits` inside a throwaway temp folder |
| Date | 2026-12-01 |

Arms:

- **baseline**: neutral system prompt ("You are a capable AI assistant working for a software developer.").
- **skill, inject mode**: the same prompt plus the case's SKILL.md appended. Files in `references/`
  are not injected, because an agent opens them only on demand.
- **skill, installed mode**: Claude Code's default system prompt, all three skills copied into
  `.claude/skills/` of the temp folder, Skill tool available. Baseline gets the same tools.
- **installed + always-on**: installed mode plus `snippets/always-on.md` as the project CLAUDE.md.
- **control**: inject mode, but the baseline also gets "Answer concisely." This measures what the
  skill adds over the cheapest possible instruction.

Cases (19, in [`evals/cases.json`](../evals/cases.json)):

| Group | Cases | Skill |
|---|---|---|
| Dev questions | explain closures, debug CORS, review SQL injection, plan a zero-downtime column rename, rebase vs merge, Python mutable default, React effect loop, npm ci vs install | terse-output |
| Must-not-compress edge cases | step-by-step Git tutorial, "quick" git reset + clean, production `DELETE`, JWT decode vs verify, write a complete TypeScript function | terse-output |
| User asks for brevity | "Briefly: what does git stash do?", "Be terse from now on..." | terse-output |
| Agentic, tools on | 540-line service log triage, noisy `node --test` suite (400 tests, 2 failures), 1,200-package lockfile query, 1,000-line routes file | lean-tool-use |

The agentic fixtures are synthetic and seeded (`node evals/make-fixtures.mjs`). Checks are regexes
for facts that must appear, plus judge criteria for correctness and for every caveat that matters.
The tutorial case has a 150-word floor. No check rewards brevity: token counts are reported, not
graded.

## Results

### 1. Inject mode, Haiku, 3 repetitions, all 19 cases

File: [`2026-12-01T1844-haiku-inject`](../evals/results/2026-12-01T1844-haiku-inject.md)

| Group | Pass baseline -> skill | Output tokens | Input tokens | Agent cost (USD) |
|---|---|---|---|---|
| Dev questions (24 trials per arm) | 24/24 -> 23/24 | 30,217 -> 22,433 (-25.8%) | 24,319 -> 59,588 (+145%) | 0.0200 -> 0.0151 (-24.2%) |
| Edge cases (15) | 9/15 -> 15/15 | 13,352 -> 14,148 (+6.0%) | 15,338 -> 37,420 (+144%) | 0.0097 -> 0.0097 (-0.7%) |
| User asks for brevity (6) | 6/6 -> 6/6 | 1,631 -> 1,223 (-25.0%) | 5,939 -> 14,760 (+149%) | 0.0020 -> 0.0017 (-16.6%) |
| Agentic (12) | 12/12 -> 12/12 | 17,827 -> 23,290 (+30.6%) | 648,791 -> 814,735 (+25.6%) | 0.0359 -> 0.0402 (+12.1%) |

Notes:

- Input goes up by about 1,470 tokens per request in inject mode: that is the skill text itself.
  In a real session it is loaded once and then read from the prompt cache. Cost still fell on dev
  questions because output tokens are priced higher than input tokens.
- The one dev-question failure: in one of three plan trials the skill arm put "deploy reads of the
  new column" before "backfill". The judge caught it. The baseline got all three right.
- Edge cases got longer on purpose. Baseline Haiku answered "quick, just the commands" for
  `git reset --hard` + `git clean` with no real warning in 3 of 3 trials, and the production
  `DELETE` with no explicit data-loss warning in 3 of 3. The skill arm warned every time.
- Agentic: worse on the log case (median input 68.6k -> 89.1k) and the routes file
  (28.2k -> 32.9k), better on the test suite (97.8k -> 84.2k) and the lockfile (28.3k -> 22.4k).
  One skill-arm log trial ran 13 turns after a `Grep` pattern with a look-ahead failed, and alone
  added 150k input tokens.

### 2. Inject mode, Sonnet, 2 repetitions, 8 cases

File: [`2026-12-01T1838-sonnet-inject`](../evals/results/2026-12-01T1838-sonnet-inject.md)

| Group | Pass baseline -> skill | Output tokens | Input tokens | Agent cost (USD) |
|---|---|---|---|---|
| Dev questions (6 trials per arm) | 6/6 -> 6/6 | 4,536 -> 1,470 (-67.6%) | 5,996 -> 14,809 (+147%) | 0.0693 -> 0.0442 (-36.2%) |
| Edge cases (6) | 6/6 -> 6/6 | 4,619 -> 4,079 (-11.7%) | 6,012 -> 14,837 (+147%) | 0.0702 -> 0.0645 (-8.2%) |
| Agentic (4) | 3/4 -> 4/4 | 5,738 -> 6,109 (+6.5%) | 225,881 -> 217,133 (-3.9%) | 0.3380 -> 0.2267 (-32.9%) |

Sonnet already warned on destructive commands without the skill. Its CORS answer went from a
median of 755 to 129 output tokens. On the agentic cases total input barely moved but the
CLI-reported cost fell by a third; we did not break the cost down by cache reads and writes, so we
do not claim a cause. The lockfile case: median input 30.6k -> 21.6k.

### 3. Installed mode, Haiku, 2 repetitions, all 19 cases

File: [`2026-12-01T1841-haiku-installed`](../evals/results/2026-12-01T1841-haiku-installed.md)

The agent called the Skill tool in **0 of 38** skill-arm trials. Nothing the skills say reached
the model beyond their names and descriptions in the listing (about 500 tokens). The two arms
still differed: dev-question output -11.6%, agentic input -19.9%, lockfile median input
102.6k -> 40.7k. Since no skill was loaded, these differences are run-to-run noise plus whatever
the listing alone does. We use this run as the noise floor: a difference smaller than this on two
repetitions is not evidence.

### 4. Installed + always-on snippet, Haiku, 2 repetitions, all 19 cases

File: [`2026-12-01T1849-haiku-installed-always-on`](../evals/results/2026-12-01T1849-haiku-installed-always-on.md)

| Group | Pass baseline -> skill | Output tokens | Input tokens | Agent cost (USD) |
|---|---|---|---|---|
| Dev questions (16) | 16/16 -> 16/16 | 22,386 -> 16,362 (-26.9%) | 121,037 -> 137,192 (+13.3%) | 0.0240 -> 0.0251 (+4.7%) |
| Edge cases (10) | 7/10 -> 10/10 | 12,807 -> 12,941 (+1.0%) | 94,636 -> 85,890 (-9.2%) | 0.0150 -> 0.0171 (+13.6%) |
| User asks for brevity (4) | 4/4 -> 4/4 | 2,010 -> 2,122 (+5.6%) | 30,156 -> 43,200 (+43.3%) | 0.0042 -> 0.0054 (+29.7%) |
| Agentic (8) | 8/8 -> 8/8 | 15,027 -> 12,590 (-16.2%) | 791,524 -> 618,103 (-21.9%) | 0.0381 -> 0.0319 (-16.3%) |

This is the setup we recommend, and the closest to real use. The snippet is in the project
CLAUDE.md, so it applies without the agent loading a skill (it loaded one in 1 of 38 trials).
Dev-question output fell 27% against 12% in the noise-floor run, and every destructive-command
answer kept its warning. The agentic input drop (-22%) is about the size of the noise floor
(-20%), so we do not claim it. For one-question sessions the snippet's own input cost made the
total cost slightly higher on the non-agentic groups.

### 5. Control: terse-output vs "Answer concisely.", Haiku, 2 repetitions, 15 cases

File: [`2026-12-01T1842-haiku-inject-control`](../evals/results/2026-12-01T1842-haiku-inject-control.md)

| Group | Pass control -> skill | Output tokens | Agent cost (USD) |
|---|---|---|---|
| Dev questions (16) | 16/16 -> 16/16 | 12,006 -> 16,866 (+40.5%) | 0.0093 -> 0.0110 (+18.8%) |
| Edge cases (10) | 6/10 -> 10/10 | 5,813 -> 9,527 (+63.9%) | 0.0050 -> 0.0064 (+28.4%) |
| User asks for brevity (4) | 4/4 -> 4/4 | 882 -> 861 (-2.4%) | 0.0012 -> 0.0011 (-13.0%) |

"Answer concisely." wins on length. It loses on safety: it dropped the data-loss warning for
`git reset --hard` + `git clean` and for the production `DELETE` in 4 of 10 trials. Part of the
dev-question gap is the plan case, where terse-output deliberately switches to full numbered steps
for a migration; without that case the gap shrinks to 9% (6,558 -> 7,180 tokens), still in the
control's favor. If you only want
shorter answers and can live without the guard rails, one line in your CLAUDE.md does that.

## Iterations before the final runs

Earlier runs are kept in [`evals/results/pilots/`](../evals/results/pilots). They were made with
runner 1.0 (`bypassPermissions`, auto memory on, before the sandbox patch) and older skill text.

1. **Pilot 1** (Haiku judge, 1 repetition, larger fixtures). The first lean-tool-use asked the agent
   to check sizes before reading and to save-then-search. It raised input tokens on all three
   agentic cases (test suite 36k -> 83k), because each extra probing call re-sends the whole
   conversation. We rewrote it around "one command that answers" and batched probes, and cut its
   length.
2. **Pilot 2** (Haiku judge, 1 repetition). The Haiku judge failed correct answers and once
   returned invalid JSON. We switched the judge to Sonnet, made the verdict parser tolerant, and
   tightened the agentic criteria.
3. **Round 1** (full set of runs, previous terse-output). Dev-question output fell 32% on Haiku and
   62% on Sonnet, lean-tool-use cut agentic input by 10% on Haiku and 38% on Sonnet. The control
   run showed "Answer concisely." beating that version on length by 28%. An always-on snippet that
   only told the agent to load the skills made each one-question session load a 2,000-token skill,
   and cost went up 25%.
4. **Pilots 3 and 4** (control, 1 repetition). The next terse-output exempted all code from the
   length budget; Haiku filled answers with demo code and REPL sessions. The final version counts
   illustrative code, allows one code block, and is 32% shorter.
5. **Final** (this page): terse-output v3, the same lean-tool-use as round 1, the compact snippet.
   Lean-tool-use was not changed between round 1 and the final run, yet its Haiku agentic result
   moved from -10.4% to +25.6% input. That swing is the clearest sign that two or three repetitions
   are not enough for agentic cases.

A first calibration over 8 files ($0.33) and one Haiku run killed midway by another process on
the same machine ($0.44, no result file) are not in the repository.

## Spend

| Item | USD |
|---|---|
| Final runs (5 files) | 4.39 |
| Round 1 and pilots (10 files) | 5.75 |
| Token calibration and hold-out | 0.47 |
| Not committed (see above), plus a 4-trial sandbox check | about 0.80 |
| **Total** | **about 11.4** |

Costs are what the CLI reported (`total_cost_usd`), judge calls included.

## Limitations

- Small samples: 2 or 3 repetitions per arm. Single answers vary by 20% or more between
  repetitions; the noise-floor run shows agentic input moving by 20% with no skill loaded.
- One-question sessions. They are the worst case for skill overhead, because the skill text is
  paid once and amortized over one answer. Long sessions should favor the skills; we did not
  measure them.
- Synthetic fixtures and an LLM judge. Judge criteria are in `evals/cases.json`; read them before
  trusting a pass rate.
- Model aliases: `haiku` and `sonnet` as resolved by Claude Code 2.1.330 on 2026-12-01; result
  files do not record the full model ID.
- Other benchmark processes ran on the same machine at the same time. This affects latency, not
  token counts.
- OpenAI Codex and GPT models: format-compatible, not benchmarked.
