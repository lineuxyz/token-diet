# Security

## What this pack can do on your machine

- **terse-output** and **lean-tool-use** are instructions (Markdown). They contain no code and
  run nothing by themselves. lean-tool-use asks the agent to prefer read-only, filtered commands;
  the agent still runs commands through your host's normal permission prompts.
- **context-audit** ships one Node script (`skills/context-audit/scripts/`). It only reads files:
  your CLAUDE.md and AGENTS.md chain, rules folders, auto memory, skill, command and agent
  frontmatter, plugin metadata, and the *names* of MCP servers in `.mcp.json`,
  `~/.claude.json` and `~/.codex/config.toml`. It never prints MCP server commands, arguments or
  environment values. It writes nothing, spawns no processes and makes no network calls. A unit
  test enforces this by scanning the script for write, spawn and network APIs, and another checks
  that every fixture file is byte-for-byte unchanged after an audit.
- **install.sh / install.ps1** copy the `skills/` folders into your agent's skills folder. No
  network, no sudo. They only remove folders they installed (marked with `.installed-by`) and move
  any other folder with the same name to `~/.claude/skill-backups/<skill>.<timestamp>` (or the
  matching `~/.codex/` and `~/.agents/` folder) instead of deleting it.
- **lean-tool-use** tells the agent to prefer the third-party `rtk` binary when it is already on
  your PATH. The pack never installs or runs rtk itself.
- **context-audit** prints MCP server names from your config after stripping control and invisible
  characters and capping them at 80 characters. Files over 4 MiB are not read and are listed as
  skipped.
- **evals/** is for maintainers. `run.mjs` calls the `claude` CLI and spends API credit. Every
  run passes sandbox settings: Bash runs in the OS sandbox, file edits are accepted only inside
  a throwaway temp folder (`acceptEdits`), writes elsewhere are denied, and auto memory is off.
  Do not point it at real projects.
  The sandbox is a guard, not a guarantee: reads are not restricted, it was tested on macOS only, and
  `failIfUnavailable` makes the run stop where no sandbox is available. Run benchmarks on a machine
  or container you trust.

## Reporting a problem

Open a private security advisory on the GitHub repository
(Security tab, "Report a vulnerability"). Please include the file, the command you ran, and what
happened. We aim to reply within a week.
