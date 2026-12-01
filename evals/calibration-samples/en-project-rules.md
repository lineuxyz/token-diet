# Project rules

## Stack
- Next.js 15 app router, TypeScript strict mode, Tailwind CSS 4.
- Postgres 16 through Prisma. Migrations live in `prisma/migrations`; never edit an applied one.
- Tests: Vitest for units, Playwright for end-to-end flows in `e2e/`.

## Conventions
- Server components by default. Add `"use client"` only for state, effects or browser APIs.
- Validate every request body with zod at the route boundary and return 400 with the issues.
- Money is stored in integer cents. Never use floats for prices or totals.
- Dates are stored in UTC and formatted in the user's time zone at render time.
- Feature flags come from `lib/flags.ts`; do not read environment variables in components.

## Commands
- `pnpm dev` starts the app on port 3000.
- `pnpm test` runs unit tests; `pnpm e2e` runs Playwright against a local build.
- `pnpm db:reset` drops and recreates the local database. It deletes all local data.

## Review checklist
1. Types pass with `pnpm tsc --noEmit`.
2. New behavior has a test that failed before the change.
3. No secrets, tokens or customer data in logs.
4. Accessibility: interactive elements are reachable by keyboard and have labels.
