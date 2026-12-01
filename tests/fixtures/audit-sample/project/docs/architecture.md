# Architecture

The app is a modular monolith. Each module owns its tables and talks to others through its public service file.

## accounts

- Entry point: `src/modules/accounts/index.ts`.
- Public service: `src/modules/accounts/service.ts`; other modules import only this file.
- Tables: `accounts_*`, migrations in `db/migrations/001_accounts.sql`.
- Background jobs: `src/modules/accounts/jobs/`, scheduled by the shared queue with the prefix `accounts:`.
- Owner team: core; on-call rotation in the team wiki.
- Known debt: N+1 queries in the list endpoint (module accounts).
- Tests: `src/modules/accounts/__tests__/`, run with `pnpm test accounts`.

## billing

- Entry point: `src/modules/billing/index.ts`.
- Public service: `src/modules/billing/service.ts`; other modules import only this file.
- Tables: `billing_*`, migrations in `db/migrations/002_billing.sql`.
- Background jobs: `src/modules/billing/jobs/`, scheduled by the shared queue with the prefix `billing:`.
- Owner team: growth; on-call rotation in the team wiki.
- Known debt: no pagination on the admin export (module billing).
- Tests: `src/modules/billing/__tests__/`, run with `pnpm test billing`.

## catalog

- Entry point: `src/modules/catalog/index.ts`.
- Public service: `src/modules/catalog/service.ts`; other modules import only this file.
- Tables: `catalog_*`, migrations in `db/migrations/003_catalog.sql`.
- Background jobs: `src/modules/catalog/jobs/`, scheduled by the shared queue with the prefix `catalog:`.
- Owner team: platform; on-call rotation in the team wiki.
- Known debt: retry storm when the provider is down (module catalog).
- Tests: `src/modules/catalog/__tests__/`, run with `pnpm test catalog`.

## checkout

- Entry point: `src/modules/checkout/index.ts`.
- Public service: `src/modules/checkout/service.ts`; other modules import only this file.
- Tables: `checkout_*`, migrations in `db/migrations/004_checkout.sql`.
- Background jobs: `src/modules/checkout/jobs/`, scheduled by the shared queue with the prefix `checkout:`.
- Owner team: core; on-call rotation in the team wiki.
- Known debt: manual cache invalidation (module checkout).
- Tests: `src/modules/checkout/__tests__/`, run with `pnpm test checkout`.

## email

- Entry point: `src/modules/email/index.ts`.
- Public service: `src/modules/email/service.ts`; other modules import only this file.
- Tables: `email_*`, migrations in `db/migrations/005_email.sql`.
- Background jobs: `src/modules/email/jobs/`, scheduled by the shared queue with the prefix `email:`.
- Owner team: growth; on-call rotation in the team wiki.
- Known debt: duplicated validation in two handlers (module email).
- Tests: `src/modules/email/__tests__/`, run with `pnpm test email`.

## exports

- Entry point: `src/modules/exports/index.ts`.
- Public service: `src/modules/exports/service.ts`; other modules import only this file.
- Tables: `exports_*`, migrations in `db/migrations/006_exports.sql`.
- Background jobs: `src/modules/exports/jobs/`, scheduled by the shared queue with the prefix `exports:`.
- Owner team: platform; on-call rotation in the team wiki.
- Known debt: missing index on created_at (module exports).
- Tests: `src/modules/exports/__tests__/`, run with `pnpm test exports`.

## feature-flags

- Entry point: `src/modules/feature-flags/index.ts`.
- Public service: `src/modules/feature-flags/service.ts`; other modules import only this file.
- Tables: `feature_flags_*`, migrations in `db/migrations/007_feature-flags.sql`.
- Background jobs: `src/modules/feature-flags/jobs/`, scheduled by the shared queue with the prefix `feature-flags:`.
- Owner team: core; on-call rotation in the team wiki.
- Known debt: N+1 queries in the list endpoint (module feature-flags).
- Tests: `src/modules/feature-flags/__tests__/`, run with `pnpm test feature-flags`.

## inventory

- Entry point: `src/modules/inventory/index.ts`.
- Public service: `src/modules/inventory/service.ts`; other modules import only this file.
- Tables: `inventory_*`, migrations in `db/migrations/008_inventory.sql`.
- Background jobs: `src/modules/inventory/jobs/`, scheduled by the shared queue with the prefix `inventory:`.
- Owner team: growth; on-call rotation in the team wiki.
- Known debt: no pagination on the admin export (module inventory).
- Tests: `src/modules/inventory/__tests__/`, run with `pnpm test inventory`.

## notifications

- Entry point: `src/modules/notifications/index.ts`.
- Public service: `src/modules/notifications/service.ts`; other modules import only this file.
- Tables: `notifications_*`, migrations in `db/migrations/009_notifications.sql`.
- Background jobs: `src/modules/notifications/jobs/`, scheduled by the shared queue with the prefix `notifications:`.
- Owner team: platform; on-call rotation in the team wiki.
- Known debt: retry storm when the provider is down (module notifications).
- Tests: `src/modules/notifications/__tests__/`, run with `pnpm test notifications`.

## orders

- Entry point: `src/modules/orders/index.ts`.
- Public service: `src/modules/orders/service.ts`; other modules import only this file.
- Tables: `orders_*`, migrations in `db/migrations/010_orders.sql`.
- Background jobs: `src/modules/orders/jobs/`, scheduled by the shared queue with the prefix `orders:`.
- Owner team: core; on-call rotation in the team wiki.
- Known debt: manual cache invalidation (module orders).
- Tests: `src/modules/orders/__tests__/`, run with `pnpm test orders`.

## reporting

- Entry point: `src/modules/reporting/index.ts`.
- Public service: `src/modules/reporting/service.ts`; other modules import only this file.
- Tables: `reporting_*`, migrations in `db/migrations/011_reporting.sql`.
- Background jobs: `src/modules/reporting/jobs/`, scheduled by the shared queue with the prefix `reporting:`.
- Owner team: growth; on-call rotation in the team wiki.
- Known debt: duplicated validation in two handlers (module reporting).
- Tests: `src/modules/reporting/__tests__/`, run with `pnpm test reporting`.

## search

- Entry point: `src/modules/search/index.ts`.
- Public service: `src/modules/search/service.ts`; other modules import only this file.
- Tables: `search_*`, migrations in `db/migrations/012_search.sql`.
- Background jobs: `src/modules/search/jobs/`, scheduled by the shared queue with the prefix `search:`.
- Owner team: platform; on-call rotation in the team wiki.
- Known debt: missing index on created_at (module search).
- Tests: `src/modules/search/__tests__/`, run with `pnpm test search`.

## Request flow

1. The router in `src/http/router.ts` matches the path.
2. `src/http/auth.ts` resolves the session and tenant.
3. The handler validates input with zod and calls one module service.
4. Services run inside a transaction opened by `withTx`.
5. Domain events are written to the outbox table in the same transaction.
6. A worker publishes outbox rows to the queue every second.
