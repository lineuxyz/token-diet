# Python maintenance scripts

- Scripts in `scripts/` use Python 3.12 and only the standard library.
- Every script supports `--dry-run` and prints what it would change.
- Scripts that touch production data require `--confirm` and log to `logs/maintenance.log`.
