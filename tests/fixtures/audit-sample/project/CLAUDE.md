# Shop API

Node 22, Fastify, TypeScript, Postgres 16 with Drizzle. See @docs/architecture.md for the module map.

## Commands
- `pnpm dev` starts the API on port 3333.
- `pnpm test` runs unit tests. `pnpm test:int` runs integration tests against Docker Postgres.
- `pnpm db:reset` drops and recreates the local database. It deletes all local data.

## Rules
- Validate every request body with zod at the route boundary; return 400 with the issues.
- Money is integer cents. Never use floats for prices.
- Dates are stored in UTC.
- Never commit secrets, tokens or .env files.
- Run the project's test command before saying a change is done.

## Example handler

```ts
import { z } from 'zod';
import type { FastifyInstance } from 'fastify';
import { orders } from '../modules/orders/service';

const CreateOrder = z.object({
  customerId: z.string().uuid(),
  items: z.array(z.object({
    sku: z.string().min(1),
    quantity: z.number().int().positive(),
  })).min(1),
  couponCode: z.string().optional(),
});

export async function routes(app: FastifyInstance) {
  app.post('/orders', async (req, reply) => {
    const parsed = CreateOrder.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({ issues: parsed.error.issues });
    }
    const order = await orders.create(parsed.data, { tenantId: req.tenant.id });
    return reply.code(201).send(order);
  });
}
```
