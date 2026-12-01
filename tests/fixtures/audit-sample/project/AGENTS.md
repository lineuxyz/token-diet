# Shop API

Node 22, Fastify, TypeScript, Postgres 16 with Drizzle. Module map: docs/architecture.md.

## Commands
- `pnpm dev` starts the API on port 3333.
- `pnpm test` runs unit tests. `pnpm test:int` runs integration tests against Docker Postgres.

## Rules
- Validate every request body with zod at the route boundary; return 400 with the issues.
- Money is integer cents. Never use floats for prices.
- Never commit secrets, tokens or .env files.
