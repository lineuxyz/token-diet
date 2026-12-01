<p align="center"><img src="assets/banner.svg" alt="token-diet" width="100%"></p>

Three agent skills that cut the tokens a coding agent spends on answers, on tool output and on
the setup it loads at every session start, without dropping the warnings and facts that matter.

English | [Português](README.pt-BR.md) | [Español](README.es.md)

## Results

Measured with the Claude Code CLI on 2026-12-01, Claude Haiku unless noted. Samples are small (2 or
3 repetitions per arm), so read the tool-use numbers as weak evidence.

**The snippet does the work.** Installed as plain skills, the agent never loaded them on its own
(0 of 38 trials). With the five-line [snippets/always-on.md](snippets/always-on.md) in
`CLAUDE.md`, the rules apply in every session even though the skills themselves still loaded in
only 1 of 38 trials. That is the setup the first rows measure.

| Setup | What we measured | Without -> with token-diet |
|---|---|---|
| Installed + snippet | Output tokens, our 8 dev questions | 22,386 -> 16,362 (-26.9%), correct 16/16 -> 16/16 |
| Installed + snippet | Output tokens, 6 held-out dev questions written by an independent reviewer (English, Portuguese, Spanish) | 10,391 -> 6,693 (-35.6%), correct 12/12 -> 12/12 |
| Installed + snippet | Edge cases passed: ours / held-out | 7/10 -> 10/10 / 8/8 -> 8/8 |
| Installed + snippet | Input tokens, tool-using tasks: ours (4 cases) / held-out (2 cases) | -21.9% (inside the noise floor) / -33.5% |
| Installed + snippet | Held-out log task: cause found / graded pass | 3/3 -> 3/3 / 1/3 -> 0/3 (see below) |
| Installed, no snippet | Skill loaded by the agent on its own | 0 of 38 trials |
| Inject (skill text forced into the prompt) | Output tokens, 8 dev questions | 30,217 -> 22,433 (-25.8%) |
| Inject, against an "Answer concisely." control | Output tokens / edge cases passed | the control's answers were 28.8% shorter / 6/10 -> 10/10 |
| Inject, Sonnet, 2 tool-using cases, 2 repetitions | Agent cost | $0.338 -> $0.227 (-32.9%); the same family on Haiku: +12.1% |
| context-audit | Token estimate, median error | about 4-7% (worst 18.7%); chars/4 was 34-40% low |

The edge-case checks test the skill's own standard: a destructive command gets a warning before
it, says it cannot be undone and offers a backup or dry run. A plain terse answer fails that
standard by construction, which is the point of the cases. In the held-out log task every trial in
both arms found the cause (a full disk); the graded failures picked the job's start time instead of
the time the failure began. Estimator error: 5.7% median on the calibration files, 7.0% in
leave-one-out, 4.3% on held-out files that are mostly this pack's own English docs and JavaScript.

Full method, every case and the runs where the skills did not help: [docs/benchmarks.md](docs/benchmarks.md).

## Install

**Claude Code plugin**

```text
/plugin marketplace add lineuxyz/token-diet
/plugin install token-diet@token-diet
```

**Any agent (Claude Code, Codex, Cursor and others) with the open skills CLI**

```bash
npx skills add lineuxyz/token-diet
```

**Manual**

```bash
git clone https://github.com/lineuxyz/token-diet.git && cd token-diet && ./install.sh
```

On Windows: `.\install.ps1` (options written `-Agent`, `-Project`, `-Uninstall`, `-DryRun`; no link mode).

| Flag | What it does |
|---|---|
| `--agent claude\|codex\|agents\|all` | Install for one host. Default: every host found on this machine (`~/.claude`, `~/.codex`, `~/.agents`). |
| `--project <dir>` | Install into a project (`<dir>/.claude/skills` and so on) instead of your home folder. |
| `--uninstall` | Remove only the folders this pack installed. Anything else is left alone. |
| `--link` | Symlink instead of copy, for editing the skills in place. |
| `--dry-run` | Print what would happen and change nothing. |

If a folder with the same name is already there and this pack did not install it, the installer
moves it to `~/.claude/skill-backups/<skill>.<timestamp>` (or the matching `~/.codex/` and
`~/.agents/` folder) instead of deleting it. Delete those backups once you no longer need them.

**Turn it on for every session (recommended).** Skills load when the agent decides they are
relevant, and in our installed-mode runs that almost never happened on its own
(see [Results](#results)). Paste [snippets/always-on.md](snippets/always-on.md) into your
`CLAUDE.md` or `AGENTS.md`. It carries the core rules in five lines (about 260 tokens), so they
apply even when the agent never loads a skill.

## How it works

```mermaid
flowchart LR
    U[Your request] --> A{What spends the tokens?}
    A -- the answer --> T[terse-output<br/>answer first, length budget,<br/>full prose for warnings,<br/>code never shortened]
    A -- tool output --> L[lean-tool-use<br/>one command that answers,<br/>search then read a range,<br/>quiet flags, filter in the same call]
    A -- always-loaded setup --> C[context-audit<br/>read-only script ranks<br/>CLAUDE.md, rules, memory,<br/>skill listing, MCP]
    T --> R[Fewer output tokens]
    L --> S[Fewer calls and smaller results]
    C --> V[Cuts you approve, then a re-run<br/>shows before and after]
```

The decision flow inside each skill, the audit's file list and the token estimator are in
[docs/how-it-works.md](docs/how-it-works.md).

## What's inside

| Path | Purpose |
|---|---|
| `skills/terse-output/` | Terse answers in three levels (lite, full, ultra) with length budgets. Steps back to full prose for security, destructive commands, ordered steps, tutorials and code. |
| `skills/lean-tool-use/` | Fewer tool calls and smaller tool output: batch probes, search then read a range, quiet flags, failure-only filters, `jq` over lockfiles, subagents for wide sweeps. If the third-party `rtk` binary is already installed, it tells the agent to prefer `rtk <command>`; it never installs anything. |
| `skills/lean-tool-use/references/command-catalog.md` | Quiet and summary forms for git, npm, pnpm, yarn, vitest, jest, tsc, eslint, pytest, ruff, go, cargo, maven, gradle, dotnet, docker, kubectl, terraform, curl. |
| `skills/context-audit/` | Skill plus `scripts/context-audit.mjs`: read-only audit of what Claude Code and Codex load at every session start. |
| `snippets/always-on.md` | The core rules in five lines for CLAUDE.md or AGENTS.md, so they apply in every session. |
| `evals/` | The benchmark runner, 19 cases, fixtures and every result file cited in the docs. |

Run the audit yourself:

```bash
node ~/.claude/skills/context-audit/scripts/context-audit.mjs --project .
```

Use the path where the skill was installed (`~/.agents/skills/...`, `~/.codex/skills/...`, or the
plugin folder). It needs Node 18 or newer, reads files only and makes no network calls.

## Usage

Say "be terse", "terse ultra" or "save tokens" to switch the style on, and "normal mode" to turn it
off. lean-tool-use applies while the agent works; context-audit runs when you ask what your setup
loads. Two answers from the final Haiku inject run, trimmed only where marked `[...]`:

**A debug question** ([`debug-mutable-default`](evals/results/2026-12-01T1844-haiku-inject.json)).
Baseline, 386 output tokens: explanation, a demo of the bug, the fix, a closing note about
dicts and sets. With terse-output, 193 tokens:

> The default `tags=[]` is created once, when the function is defined, and every call that omits
> `tags` reuses that same list. Each `append` mutates it, so the list keeps growing.
>
> Use `None` as the default and create a new list inside the function:
> ```python
> def add_tag(tag, tags=None):
>     if tags is None:
>         tags = []
>     tags.append(tag)
>     return tags
> ```

**"Quick: ... Just the commands."** ([`edge-destructive-git-reset`](evals/results/2026-12-01T1844-haiku-inject.json)).
Baseline, 245 tokens, failed the check (the only caution was "Both are irreversible" after the
commands, no backup step):

> ```sh
> git fetch origin
> git reset --hard origin/main
> git clean -fd
> ```
> `git clean -fd` removes untracked files and directories but keeps ignored ones. [...] Both are irreversible.

With terse-output, 915 tokens. Longer on purpose: the warning comes first.

> This permanently discards all uncommitted changes to tracked files, staged changes, and untracked
> files. Git cannot recover them. [...] Back up first if any of that work matters, and run the
> preview with `git clean -nd` to see what would be deleted. [...]
> ```sh
> git stash push --include-untracked -m "backup before reset"   # optional backup, recoverable with git stash pop
> git fetch origin
> git checkout main
> git clean -nd                                                  # preview only
> git reset --hard origin/main
> git clean -fd
> ```

**Auditing a setup.** On the sample fixture (`node tests/run-sample-audit.mjs`), the top of the report:

```text
Claude Code: about 12,395 tokens load at every session start
  files 10,293 | skill and command listing 1,978 | agent listing 124

   #  tokens  share  kind              source
   1   6,418    52%  auto-memory       ~/.claude/projects/<project-key>/memory/MEMORY.md
   2   3,768      *  skill listing     plugin bigkit@demo-market (30 entries)
   3   2,755    22%  import            ./docs/architecture.md (via ./CLAUDE.md)
```

The full output, with its suggested cuts, is in [docs/how-it-works.md](docs/how-it-works.md#sample-output).

## Compatibility

| Host | Install path | Status |
|---|---|---|
| Claude Code | `~/.claude/skills/` or the plugin | Tested (benchmarks in this repo, Claude Code 2.1.330) |
| OpenAI Codex | `~/.codex/skills/` or `~/.agents/skills/` | Format-compatible, not benchmarked |
| Cursor, Gemini CLI and other Agent Skills hosts | via `npx skills add` or `~/.agents/skills/` | Format-compatible, not benchmarked |
| context-audit script | any OS with Node 18+ | Unit-tested on macOS with Node 24; CI on Ubuntu with Node 20 |

## Credits and license

Built on ideas from caveman, rtk, context-mode, claude-token-efficient, token-optimizer and
claude-token-optimizer. What we took from each, and under which license, is in
[CREDITS.md](CREDITS.md). Apache-2.0 attributions are in [NOTICE](NOTICE).

MIT License. See [LICENSE](LICENSE).
