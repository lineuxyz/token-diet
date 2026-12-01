# Command catalog: quiet and summary forms

Each row: the noisy form agents tend to run, the lean form, and what the lean form keeps.
Flags come from each tool's documentation. Versions differ; if a flag is rejected, fall back to
the save-then-search pattern from SKILL.md instead of retrying variants.

Save-then-search, the pattern that works for any command:

```bash
CMD > /tmp/out.log 2>&1; echo "exit=$?"; grep -n -i -E 'error|fail|warn' /tmp/out.log | head -40
```

Two rules for every row below:

- **A failure must stay visible.** A pipe into `head`, `tail` or `grep` hides the command's exit
  code, and a filter can print nothing when the run failed. Use save-then-search with
  `echo "exit=$?"`, or run `set -o pipefail` first, and keep `error|Error|FAIL` in any grep.
  Never read "no output" as "no problems" without the exit code.
- **Quiet flags hide information.** `--no-audit` hides vulnerability notices and `--quiet` hides
  warnings. Use them only for routine runs; when the user asks about security, warnings or
  upgrades, run without them and report what they show.

## git

| Instead of | Run | Keeps |
|---|---|---|
| `git status` | `git status -sb` | branch, ahead/behind, one line per file |
| `git diff` | `git --no-pager diff --stat`, then `git --no-pager diff -- path/to/file` | which files changed, then only the file you need |
| `git diff` (big) | `git --no-pager diff -U1 -- path` | changes with 1 line of context instead of 3 |
| `git log` | `git --no-pager log --oneline -n 20` | one line per commit |
| `git show <sha>` | `git --no-pager show --stat <sha>` | message and file list; add `-- path` for one file |
| `git blame file` | `git blame -L 120,140 file` | only the lines you care about |
| `git commit` / `git push` / `git pull` | add `-q` | errors still print |
| `git clone url` | `git clone --depth 1 -q url` | current tree only |

## JavaScript and TypeScript

| Instead of | Run | Keeps |
|---|---|---|
| `npm install` | `npm install --no-audit --no-fund --loglevel=error` (keeps `npm install` semantics; `npm ci` is a different command that needs a lockfile) | errors only; vulnerability notices hidden, see the rule above |
| `pnpm install` | `pnpm install --reporter=silent` | errors only |
| `yarn install` | `yarn install --silent` (Yarn 1) | errors only |
| `npm test` | `npm test --silent` (hides npm's own banner) plus save-then-search | runner output |
| `npx vitest` | `npx vitest run --reporter=dot` | a dot per test, full detail for failures |
| `npx jest` | `npx jest --silent` (hides `console.*` from tests), one file: `npx jest path/to/file.test.ts` | failures and summary |
| `npx tsc` | `npx tsc --noEmit --pretty false > /tmp/tsc.log 2>&1; echo "exit=$?"; head -50 /tmp/tsc.log` | exit code, then one line per type error |
| `npx eslint .` | `npx eslint . --quiet` | errors only; warnings hidden, see the rule above |
| `npm ls` | `npm ls <pkg>` | why one package is installed |
| `npm outdated` | `npm outdated --json > /tmp/outdated.json; echo "exit=$?"; jq 'keys' /tmp/outdated.json` | names only (exit 1 just means something is outdated; an empty or invalid file means the command failed) |

## Python

| Instead of | Run | Keeps |
|---|---|---|
| `pip install -r requirements.txt` | `pip install -q -r requirements.txt` | errors |
| `pytest` | `pytest -q --tb=short --no-header -rf` | failures with short tracebacks, one-line summary per failure |
| `pytest` (first failure only) | `pytest -x -q --tb=short` | stops at the first failure; use only when one failure is enough |
| `ruff check .` | `ruff check . --output-format=concise` or `ruff check . --statistics` | one line per issue, or counts per rule |
| `mypy .` | `mypy . > /tmp/mypy.log 2>&1; echo "exit=$?"; tail -n 40 /tmp/mypy.log` | exit code, last errors and the summary line |

## Go, Rust, JVM, .NET

| Instead of | Run | Keeps |
|---|---|---|
| `go test ./...` | `go test ./... > /tmp/go.log 2>&1; echo "exit=$?"; grep -E '^(FAIL\|--- FAIL\|panic)' /tmp/go.log`, then `rg -n -A20 'TestName' /tmp/go.log` for each failure | exit code and every failing package and test; detail only where you need it |
| `go test` one test | `go test ./pkg/... -run 'TestName$'` | only that test |
| `cargo build` / `cargo test` | `cargo build -q` / `cargo test -q` | errors, failures, summary |
| `cargo clippy` | `cargo clippy --message-format=short` | one line per lint |
| `mvn test` | `mvn -q -B test` | errors and failures, no download progress |
| `./gradlew build` | `./gradlew build -q` | errors |
| `dotnet test` | `dotnet test --nologo -v q` | failures and summary |

## Builds, containers, cloud

| Instead of | Run | Keeps |
|---|---|---|
| `make` | `make -s` | recipe output without the echoed commands |
| `docker build .` | `docker build -q .` (image id only, errors still print) or `docker build --progress=plain . > /tmp/build.log 2>&1; echo "exit=$?"; tail -n 40 /tmp/build.log` | exit code, the result or the failing step |
| `docker logs app` | `docker logs --tail 100 app` | recent lines |
| `docker compose logs` | `docker compose logs --tail=100 service` | one service, recent lines |
| `docker ps` | `docker ps --format '{{.Names}}\t{{.Status}}'` | name and status |
| `kubectl logs pod` | `kubectl logs pod --tail=100` | recent lines |
| `kubectl get pods -o yaml` | `kubectl get pods --no-headers` or `-o jsonpath=...` | the field you need |
| `terraform plan` | `terraform plan -no-color > /tmp/plan.txt 2>&1; echo "exit=$?"; grep -E '^\s+[-+~]\|Plan:\|No changes\|Error\|Warning' /tmp/plan.txt` | exit code, resource changes, the summary, and any error (a failed plan is never read as "no changes") |
| `curl url` | `curl -sS -o /tmp/body -w '%{http_code}\n' url`, then inspect `/tmp/body` with `head -c 500` or `jq` | status code, then only the part of the body you need |

## Files and search

| Instead of | Run | Keeps |
|---|---|---|
| `cat big.log` | `wc -l big.log`, then `grep -n`, `tail -n 100`, `sed -n 'a,bp'` | the relevant lines |
| `ls -laR` / `find .` | `git ls-files > /tmp/files.txt; echo "exit=$?"; wc -l < /tmp/files.txt; head -100 /tmp/files.txt`, or `tree -L 2 -I node_modules` | project shape and total count without vendored trees (exit 128 means not a git repo) |
| `grep -r pattern .` | `rg -n --max-columns 200 pattern src > /tmp/rg.txt; echo "exit=$?"; head -50 /tmp/rg.txt` | matches, long lines trimmed, vendored dirs skipped by `.gitignore`; exit 1 means no match, exit 2 means an error such as a wrong path |
| `grep -r` (which files?) | `rg -l pattern` or `rg -c pattern` | file names or counts |
| `cat data.json` | `jq 'keys'`, `jq '.items \| length'`, `jq '.items[0]'` | structure, then one sample |
| `cat file.min.js` | `head -c 400 file.min.js`, or `rg -o '.{60}needle.{60}' file.min.js` | a window around what you need |
| `cat .env` | do not print secrets; `grep -c . .env`, or `cut -d= -f1 .env` for key names | names without values |
