---
name: db-migrate
description: Creates and checks Drizzle migrations for this project. Use when the user changes a table, adds a column or index, or asks for a migration.
---

1. Edit the schema in `src/db/schema/`.
2. Run `pnpm drizzle-kit generate` and read the generated SQL.
3. Flag any `DROP` or type change and ask before applying it.
