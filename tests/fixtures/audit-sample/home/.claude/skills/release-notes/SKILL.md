---
name: release-notes
description: Writes release notes and changelog entries from the git history between two tags or since the last release, grouping commits into features, fixes, performance work, breaking changes and internal chores, linking pull requests and issues when the commit messages reference them, crediting authors, flagging commits whose messages do not follow the conventional commit format so a human can classify them, and producing output in Markdown suitable for GitHub releases, a CHANGELOG.md file, or a short announcement post. Use when the user asks for release notes, a changelog, what changed since the last version, a summary of commits between tags, or help preparing a release announcement for users or for the team.
---

# Release notes

1. Find the range: `git describe --tags --abbrev=0` for the last tag, or use the two tags the user gave.
2. List commits: `git --no-pager log --oneline <from>..<to>`.
3. Group by type. Put breaking changes first, with migration notes.
4. Link `#123` references to pull requests.
