import express from 'express';
import rateLimit from 'express-rate-limit';
import { requireAuth, requireRole } from './auth.js';
import * as db from './db.js';

export const router = express.Router();

// General API limit, applied to every route below.
const apiLimiter = rateLimit({ windowMs: 60 * 1000, max: 300, standardHeaders: true });
router.use(apiLimiter);

router.get('/api/orders', requireAuth, async (req, res, next) => {
  try {
    const rows = await db.orders.list({ tenantId: req.tenant.id, limit: Math.min(Number(req.query.limit) || 50, 200) });
    res.json({ items: rows });
  } catch (err) {
    req.log.error({ err, route: 'GET /api/orders' }, 'order handler failed');
    next(err);
  }
});

router.get('/api/orders/:id', requireAuth, async (req, res, next) => {
  try {
    const row = await db.orders.get(req.params.id, req.tenant.id);
    if (!row) return res.status(404).json({ error: 'order not found' });
    res.json(row);
  } catch (err) {
    req.log.error({ err, route: 'GET /api/orders/:id' }, 'order handler failed');
    next(err);
  }
});

router.post('/api/orders', requireAuth, async (req, res, next) => {
  try {
    const created = await db.orders.create({ ...req.body, tenantId: req.tenant.id });
    res.status(201).json(created);
  } catch (err) {
    req.log.error({ err, route: 'POST /api/orders' }, 'order handler failed');
    next(err);
  }
});

router.put('/api/orders/:id', requireAuth, async (req, res, next) => {
  try {
    const updated = await db.orders.update(req.params.id, req.tenant.id, req.body);
    if (!updated) return res.status(404).json({ error: 'order not found' });
    res.json(updated);
  } catch (err) {
    req.log.error({ err, route: 'PUT /api/orders/:id' }, 'order handler failed');
    next(err);
  }
});

router.delete('/api/orders/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const removed = await db.orders.remove(req.params.id, req.tenant.id);
    if (!removed) return res.status(404).json({ error: 'order not found' });
    res.status(204).end();
  } catch (err) {
    req.log.error({ err, route: 'DELETE /api/orders/:id' }, 'order handler failed');
    next(err);
  }
});

router.get('/api/carts', requireAuth, async (req, res, next) => {
  try {
    const rows = await db.carts.list({ tenantId: req.tenant.id, limit: Math.min(Number(req.query.limit) || 50, 200) });
    res.json({ items: rows });
  } catch (err) {
    req.log.error({ err, route: 'GET /api/carts' }, 'cart handler failed');
    next(err);
  }
});

router.get('/api/carts/:id', requireAuth, async (req, res, next) => {
  try {
    const row = await db.carts.get(req.params.id, req.tenant.id);
    if (!row) return res.status(404).json({ error: 'cart not found' });
    res.json(row);
  } catch (err) {
    req.log.error({ err, route: 'GET /api/carts/:id' }, 'cart handler failed');
    next(err);
  }
});

router.post('/api/carts', requireAuth, async (req, res, next) => {
  try {
    const created = await db.carts.create({ ...req.body, tenantId: req.tenant.id });
    res.status(201).json(created);
  } catch (err) {
    req.log.error({ err, route: 'POST /api/carts' }, 'cart handler failed');
    next(err);
  }
});

router.put('/api/carts/:id', requireAuth, async (req, res, next) => {
  try {
    const updated = await db.carts.update(req.params.id, req.tenant.id, req.body);
    if (!updated) return res.status(404).json({ error: 'cart not found' });
    res.json(updated);
  } catch (err) {
    req.log.error({ err, route: 'PUT /api/carts/:id' }, 'cart handler failed');
    next(err);
  }
});

router.delete('/api/carts/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const removed = await db.carts.remove(req.params.id, req.tenant.id);
    if (!removed) return res.status(404).json({ error: 'cart not found' });
    res.status(204).end();
  } catch (err) {
    req.log.error({ err, route: 'DELETE /api/carts/:id' }, 'cart handler failed');
    next(err);
  }
});

router.get('/api/products', requireAuth, async (req, res, next) => {
  try {
    const rows = await db.products.list({ tenantId: req.tenant.id, limit: Math.min(Number(req.query.limit) || 50, 200) });
    res.json({ items: rows });
  } catch (err) {
    req.log.error({ err, route: 'GET /api/products' }, 'product handler failed');
    next(err);
  }
});

router.get('/api/products/:id', requireAuth, async (req, res, next) => {
  try {
    const row = await db.products.get(req.params.id, req.tenant.id);
    if (!row) return res.status(404).json({ error: 'product not found' });
    res.json(row);
  } catch (err) {
    req.log.error({ err, route: 'GET /api/products/:id' }, 'product handler failed');
    next(err);
  }
});

router.post('/api/products', requireAuth, async (req, res, next) => {
  try {
    const created = await db.products.create({ ...req.body, tenantId: req.tenant.id });
    res.status(201).json(created);
  } catch (err) {
    req.log.error({ err, route: 'POST /api/products' }, 'product handler failed');
    next(err);
  }
});

router.put('/api/products/:id', requireAuth, async (req, res, next) => {
  try {
    const updated = await db.products.update(req.params.id, req.tenant.id, req.body);
    if (!updated) return res.status(404).json({ error: 'product not found' });
    res.json(updated);
  } catch (err) {
    req.log.error({ err, route: 'PUT /api/products/:id' }, 'product handler failed');
    next(err);
  }
});

router.delete('/api/products/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const removed = await db.products.remove(req.params.id, req.tenant.id);
    if (!removed) return res.status(404).json({ error: 'product not found' });
    res.status(204).end();
  } catch (err) {
    req.log.error({ err, route: 'DELETE /api/products/:id' }, 'product handler failed');
    next(err);
  }
});

// Search is expensive; keep it cheap for anonymous users.
const searchLimiter = rateLimit({ windowMs: 60 * 1000, max: 30 });
router.get('/api/search', searchLimiter, async (req, res) => {
  res.json(await db.products.search(String(req.query.q ?? ''), { limit: 20 }));
});

router.get('/api/users', requireAuth, async (req, res, next) => {
  try {
    const rows = await db.users.list({ tenantId: req.tenant.id, limit: Math.min(Number(req.query.limit) || 50, 200) });
    res.json({ items: rows });
  } catch (err) {
    req.log.error({ err, route: 'GET /api/users' }, 'user handler failed');
    next(err);
  }
});

router.get('/api/users/:id', requireAuth, async (req, res, next) => {
  try {
    const row = await db.users.get(req.params.id, req.tenant.id);
    if (!row) return res.status(404).json({ error: 'user not found' });
    res.json(row);
  } catch (err) {
    req.log.error({ err, route: 'GET /api/users/:id' }, 'user handler failed');
    next(err);
  }
});

router.post('/api/users', requireAuth, async (req, res, next) => {
  try {
    const created = await db.users.create({ ...req.body, tenantId: req.tenant.id });
    res.status(201).json(created);
  } catch (err) {
    req.log.error({ err, route: 'POST /api/users' }, 'user handler failed');
    next(err);
  }
});

router.put('/api/users/:id', requireAuth, async (req, res, next) => {
  try {
    const updated = await db.users.update(req.params.id, req.tenant.id, req.body);
    if (!updated) return res.status(404).json({ error: 'user not found' });
    res.json(updated);
  } catch (err) {
    req.log.error({ err, route: 'PUT /api/users/:id' }, 'user handler failed');
    next(err);
  }
});

router.delete('/api/users/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const removed = await db.users.remove(req.params.id, req.tenant.id);
    if (!removed) return res.status(404).json({ error: 'user not found' });
    res.status(204).end();
  } catch (err) {
    req.log.error({ err, route: 'DELETE /api/users/:id' }, 'user handler failed');
    next(err);
  }
});

// Brute-force protection for credentials. Counted per IP and email.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  keyGenerator: (req) => `${req.ip}:${String(req.body?.email ?? '').toLowerCase()}`,
  message: { error: 'Too many login attempts, try again in 15 minutes' },
});

router.post('/api/login', loginLimiter, async (req, res, next) => {
  try {
    const session = await db.users.login(req.body.email, req.body.password);
    if (!session) return res.status(401).json({ error: 'invalid credentials' });
    res.json(session);
  } catch (err) {
    next(err);
  }
});

router.get('/api/invoices', requireAuth, async (req, res, next) => {
  try {
    const rows = await db.invoices.list({ tenantId: req.tenant.id, limit: Math.min(Number(req.query.limit) || 50, 200) });
    res.json({ items: rows });
  } catch (err) {
    req.log.error({ err, route: 'GET /api/invoices' }, 'invoice handler failed');
    next(err);
  }
});

router.get('/api/invoices/:id', requireAuth, async (req, res, next) => {
  try {
    const row = await db.invoices.get(req.params.id, req.tenant.id);
    if (!row) return res.status(404).json({ error: 'invoice not found' });
    res.json(row);
  } catch (err) {
    req.log.error({ err, route: 'GET /api/invoices/:id' }, 'invoice handler failed');
    next(err);
  }
});

router.post('/api/invoices', requireAuth, async (req, res, next) => {
  try {
    const created = await db.invoices.create({ ...req.body, tenantId: req.tenant.id });
    res.status(201).json(created);
  } catch (err) {
    req.log.error({ err, route: 'POST /api/invoices' }, 'invoice handler failed');
    next(err);
  }
});

router.put('/api/invoices/:id', requireAuth, async (req, res, next) => {
  try {
    const updated = await db.invoices.update(req.params.id, req.tenant.id, req.body);
    if (!updated) return res.status(404).json({ error: 'invoice not found' });
    res.json(updated);
  } catch (err) {
    req.log.error({ err, route: 'PUT /api/invoices/:id' }, 'invoice handler failed');
    next(err);
  }
});

router.delete('/api/invoices/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const removed = await db.invoices.remove(req.params.id, req.tenant.id);
    if (!removed) return res.status(404).json({ error: 'invoice not found' });
    res.status(204).end();
  } catch (err) {
    req.log.error({ err, route: 'DELETE /api/invoices/:id' }, 'invoice handler failed');
    next(err);
  }
});

router.get('/api/coupons', requireAuth, async (req, res, next) => {
  try {
    const rows = await db.coupons.list({ tenantId: req.tenant.id, limit: Math.min(Number(req.query.limit) || 50, 200) });
    res.json({ items: rows });
  } catch (err) {
    req.log.error({ err, route: 'GET /api/coupons' }, 'coupon handler failed');
    next(err);
  }
});

router.get('/api/coupons/:id', requireAuth, async (req, res, next) => {
  try {
    const row = await db.coupons.get(req.params.id, req.tenant.id);
    if (!row) return res.status(404).json({ error: 'coupon not found' });
    res.json(row);
  } catch (err) {
    req.log.error({ err, route: 'GET /api/coupons/:id' }, 'coupon handler failed');
    next(err);
  }
});

router.post('/api/coupons', requireAuth, async (req, res, next) => {
  try {
    const created = await db.coupons.create({ ...req.body, tenantId: req.tenant.id });
    res.status(201).json(created);
  } catch (err) {
    req.log.error({ err, route: 'POST /api/coupons' }, 'coupon handler failed');
    next(err);
  }
});

router.put('/api/coupons/:id', requireAuth, async (req, res, next) => {
  try {
    const updated = await db.coupons.update(req.params.id, req.tenant.id, req.body);
    if (!updated) return res.status(404).json({ error: 'coupon not found' });
    res.json(updated);
  } catch (err) {
    req.log.error({ err, route: 'PUT /api/coupons/:id' }, 'coupon handler failed');
    next(err);
  }
});

router.delete('/api/coupons/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const removed = await db.coupons.remove(req.params.id, req.tenant.id);
    if (!removed) return res.status(404).json({ error: 'coupon not found' });
    res.status(204).end();
  } catch (err) {
    req.log.error({ err, route: 'DELETE /api/coupons/:id' }, 'coupon handler failed');
    next(err);
  }
});

router.get('/api/reviews', requireAuth, async (req, res, next) => {
  try {
    const rows = await db.reviews.list({ tenantId: req.tenant.id, limit: Math.min(Number(req.query.limit) || 50, 200) });
    res.json({ items: rows });
  } catch (err) {
    req.log.error({ err, route: 'GET /api/reviews' }, 'review handler failed');
    next(err);
  }
});

router.get('/api/reviews/:id', requireAuth, async (req, res, next) => {
  try {
    const row = await db.reviews.get(req.params.id, req.tenant.id);
    if (!row) return res.status(404).json({ error: 'review not found' });
    res.json(row);
  } catch (err) {
    req.log.error({ err, route: 'GET /api/reviews/:id' }, 'review handler failed');
    next(err);
  }
});

router.post('/api/reviews', requireAuth, async (req, res, next) => {
  try {
    const created = await db.reviews.create({ ...req.body, tenantId: req.tenant.id });
    res.status(201).json(created);
  } catch (err) {
    req.log.error({ err, route: 'POST /api/reviews' }, 'review handler failed');
    next(err);
  }
});

router.put('/api/reviews/:id', requireAuth, async (req, res, next) => {
  try {
    const updated = await db.reviews.update(req.params.id, req.tenant.id, req.body);
    if (!updated) return res.status(404).json({ error: 'review not found' });
    res.json(updated);
  } catch (err) {
    req.log.error({ err, route: 'PUT /api/reviews/:id' }, 'review handler failed');
    next(err);
  }
});

router.delete('/api/reviews/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const removed = await db.reviews.remove(req.params.id, req.tenant.id);
    if (!removed) return res.status(404).json({ error: 'review not found' });
    res.status(204).end();
  } catch (err) {
    req.log.error({ err, route: 'DELETE /api/reviews/:id' }, 'review handler failed');
    next(err);
  }
});

router.get('/api/shipments', requireAuth, async (req, res, next) => {
  try {
    const rows = await db.shipments.list({ tenantId: req.tenant.id, limit: Math.min(Number(req.query.limit) || 50, 200) });
    res.json({ items: rows });
  } catch (err) {
    req.log.error({ err, route: 'GET /api/shipments' }, 'shipment handler failed');
    next(err);
  }
});

router.get('/api/shipments/:id', requireAuth, async (req, res, next) => {
  try {
    const row = await db.shipments.get(req.params.id, req.tenant.id);
    if (!row) return res.status(404).json({ error: 'shipment not found' });
    res.json(row);
  } catch (err) {
    req.log.error({ err, route: 'GET /api/shipments/:id' }, 'shipment handler failed');
    next(err);
  }
});

router.post('/api/shipments', requireAuth, async (req, res, next) => {
  try {
    const created = await db.shipments.create({ ...req.body, tenantId: req.tenant.id });
    res.status(201).json(created);
  } catch (err) {
    req.log.error({ err, route: 'POST /api/shipments' }, 'shipment handler failed');
    next(err);
  }
});

router.put('/api/shipments/:id', requireAuth, async (req, res, next) => {
  try {
    const updated = await db.shipments.update(req.params.id, req.tenant.id, req.body);
    if (!updated) return res.status(404).json({ error: 'shipment not found' });
    res.json(updated);
  } catch (err) {
    req.log.error({ err, route: 'PUT /api/shipments/:id' }, 'shipment handler failed');
    next(err);
  }
});

router.delete('/api/shipments/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const removed = await db.shipments.remove(req.params.id, req.tenant.id);
    if (!removed) return res.status(404).json({ error: 'shipment not found' });
    res.status(204).end();
  } catch (err) {
    req.log.error({ err, route: 'DELETE /api/shipments/:id' }, 'shipment handler failed');
    next(err);
  }
});

router.get('/api/refunds', requireAuth, async (req, res, next) => {
  try {
    const rows = await db.refunds.list({ tenantId: req.tenant.id, limit: Math.min(Number(req.query.limit) || 50, 200) });
    res.json({ items: rows });
  } catch (err) {
    req.log.error({ err, route: 'GET /api/refunds' }, 'refund handler failed');
    next(err);
  }
});

router.get('/api/refunds/:id', requireAuth, async (req, res, next) => {
  try {
    const row = await db.refunds.get(req.params.id, req.tenant.id);
    if (!row) return res.status(404).json({ error: 'refund not found' });
    res.json(row);
  } catch (err) {
    req.log.error({ err, route: 'GET /api/refunds/:id' }, 'refund handler failed');
    next(err);
  }
});

router.post('/api/refunds', requireAuth, async (req, res, next) => {
  try {
    const created = await db.refunds.create({ ...req.body, tenantId: req.tenant.id });
    res.status(201).json(created);
  } catch (err) {
    req.log.error({ err, route: 'POST /api/refunds' }, 'refund handler failed');
    next(err);
  }
});

router.put('/api/refunds/:id', requireAuth, async (req, res, next) => {
  try {
    const updated = await db.refunds.update(req.params.id, req.tenant.id, req.body);
    if (!updated) return res.status(404).json({ error: 'refund not found' });
    res.json(updated);
  } catch (err) {
    req.log.error({ err, route: 'PUT /api/refunds/:id' }, 'refund handler failed');
    next(err);
  }
});

router.delete('/api/refunds/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const removed = await db.refunds.remove(req.params.id, req.tenant.id);
    if (!removed) return res.status(404).json({ error: 'refund not found' });
    res.status(204).end();
  } catch (err) {
    req.log.error({ err, route: 'DELETE /api/refunds/:id' }, 'refund handler failed');
    next(err);
  }
});

router.get('/api/webhooks', requireAuth, async (req, res, next) => {
  try {
    const rows = await db.webhooks.list({ tenantId: req.tenant.id, limit: Math.min(Number(req.query.limit) || 50, 200) });
    res.json({ items: rows });
  } catch (err) {
    req.log.error({ err, route: 'GET /api/webhooks' }, 'webhook handler failed');
    next(err);
  }
});

router.get('/api/webhooks/:id', requireAuth, async (req, res, next) => {
  try {
    const row = await db.webhooks.get(req.params.id, req.tenant.id);
    if (!row) return res.status(404).json({ error: 'webhook not found' });
    res.json(row);
  } catch (err) {
    req.log.error({ err, route: 'GET /api/webhooks/:id' }, 'webhook handler failed');
    next(err);
  }
});

router.post('/api/webhooks', requireAuth, async (req, res, next) => {
  try {
    const created = await db.webhooks.create({ ...req.body, tenantId: req.tenant.id });
    res.status(201).json(created);
  } catch (err) {
    req.log.error({ err, route: 'POST /api/webhooks' }, 'webhook handler failed');
    next(err);
  }
});

router.put('/api/webhooks/:id', requireAuth, async (req, res, next) => {
  try {
    const updated = await db.webhooks.update(req.params.id, req.tenant.id, req.body);
    if (!updated) return res.status(404).json({ error: 'webhook not found' });
    res.json(updated);
  } catch (err) {
    req.log.error({ err, route: 'PUT /api/webhooks/:id' }, 'webhook handler failed');
    next(err);
  }
});

router.delete('/api/webhooks/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const removed = await db.webhooks.remove(req.params.id, req.tenant.id);
    if (!removed) return res.status(404).json({ error: 'webhook not found' });
    res.status(204).end();
  } catch (err) {
    req.log.error({ err, route: 'DELETE /api/webhooks/:id' }, 'webhook handler failed');
    next(err);
  }
});

router.get('/api/reports', requireAuth, async (req, res, next) => {
  try {
    const rows = await db.reports.list({ tenantId: req.tenant.id, limit: Math.min(Number(req.query.limit) || 50, 200) });
    res.json({ items: rows });
  } catch (err) {
    req.log.error({ err, route: 'GET /api/reports' }, 'report handler failed');
    next(err);
  }
});

router.get('/api/reports/:id', requireAuth, async (req, res, next) => {
  try {
    const row = await db.reports.get(req.params.id, req.tenant.id);
    if (!row) return res.status(404).json({ error: 'report not found' });
    res.json(row);
  } catch (err) {
    req.log.error({ err, route: 'GET /api/reports/:id' }, 'report handler failed');
    next(err);
  }
});

router.post('/api/reports', requireAuth, async (req, res, next) => {
  try {
    const created = await db.reports.create({ ...req.body, tenantId: req.tenant.id });
    res.status(201).json(created);
  } catch (err) {
    req.log.error({ err, route: 'POST /api/reports' }, 'report handler failed');
    next(err);
  }
});

router.put('/api/reports/:id', requireAuth, async (req, res, next) => {
  try {
    const updated = await db.reports.update(req.params.id, req.tenant.id, req.body);
    if (!updated) return res.status(404).json({ error: 'report not found' });
    res.json(updated);
  } catch (err) {
    req.log.error({ err, route: 'PUT /api/reports/:id' }, 'report handler failed');
    next(err);
  }
});

router.delete('/api/reports/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const removed = await db.reports.remove(req.params.id, req.tenant.id);
    if (!removed) return res.status(404).json({ error: 'report not found' });
    res.status(204).end();
  } catch (err) {
    req.log.error({ err, route: 'DELETE /api/reports/:id' }, 'report handler failed');
    next(err);
  }
});

router.get('/api/teams', requireAuth, async (req, res, next) => {
  try {
    const rows = await db.teams.list({ tenantId: req.tenant.id, limit: Math.min(Number(req.query.limit) || 50, 200) });
    res.json({ items: rows });
  } catch (err) {
    req.log.error({ err, route: 'GET /api/teams' }, 'team handler failed');
    next(err);
  }
});

router.get('/api/teams/:id', requireAuth, async (req, res, next) => {
  try {
    const row = await db.teams.get(req.params.id, req.tenant.id);
    if (!row) return res.status(404).json({ error: 'team not found' });
    res.json(row);
  } catch (err) {
    req.log.error({ err, route: 'GET /api/teams/:id' }, 'team handler failed');
    next(err);
  }
});

router.post('/api/teams', requireAuth, async (req, res, next) => {
  try {
    const created = await db.teams.create({ ...req.body, tenantId: req.tenant.id });
    res.status(201).json(created);
  } catch (err) {
    req.log.error({ err, route: 'POST /api/teams' }, 'team handler failed');
    next(err);
  }
});

router.put('/api/teams/:id', requireAuth, async (req, res, next) => {
  try {
    const updated = await db.teams.update(req.params.id, req.tenant.id, req.body);
    if (!updated) return res.status(404).json({ error: 'team not found' });
    res.json(updated);
  } catch (err) {
    req.log.error({ err, route: 'PUT /api/teams/:id' }, 'team handler failed');
    next(err);
  }
});

router.delete('/api/teams/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const removed = await db.teams.remove(req.params.id, req.tenant.id);
    if (!removed) return res.status(404).json({ error: 'team not found' });
    res.status(204).end();
  } catch (err) {
    req.log.error({ err, route: 'DELETE /api/teams/:id' }, 'team handler failed');
    next(err);
  }
});

router.get('/api/addresses', requireAuth, async (req, res, next) => {
  try {
    const rows = await db.addresses.list({ tenantId: req.tenant.id, limit: Math.min(Number(req.query.limit) || 50, 200) });
    res.json({ items: rows });
  } catch (err) {
    req.log.error({ err, route: 'GET /api/addresses' }, 'addresse handler failed');
    next(err);
  }
});

router.get('/api/addresses/:id', requireAuth, async (req, res, next) => {
  try {
    const row = await db.addresses.get(req.params.id, req.tenant.id);
    if (!row) return res.status(404).json({ error: 'addresse not found' });
    res.json(row);
  } catch (err) {
    req.log.error({ err, route: 'GET /api/addresses/:id' }, 'addresse handler failed');
    next(err);
  }
});

router.post('/api/addresses', requireAuth, async (req, res, next) => {
  try {
    const created = await db.addresses.create({ ...req.body, tenantId: req.tenant.id });
    res.status(201).json(created);
  } catch (err) {
    req.log.error({ err, route: 'POST /api/addresses' }, 'addresse handler failed');
    next(err);
  }
});

router.put('/api/addresses/:id', requireAuth, async (req, res, next) => {
  try {
    const updated = await db.addresses.update(req.params.id, req.tenant.id, req.body);
    if (!updated) return res.status(404).json({ error: 'addresse not found' });
    res.json(updated);
  } catch (err) {
    req.log.error({ err, route: 'PUT /api/addresses/:id' }, 'addresse handler failed');
    next(err);
  }
});

router.delete('/api/addresses/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const removed = await db.addresses.remove(req.params.id, req.tenant.id);
    if (!removed) return res.status(404).json({ error: 'addresse not found' });
    res.status(204).end();
  } catch (err) {
    req.log.error({ err, route: 'DELETE /api/addresses/:id' }, 'addresse handler failed');
    next(err);
  }
});

router.get('/api/payments', requireAuth, async (req, res, next) => {
  try {
    const rows = await db.payments.list({ tenantId: req.tenant.id, limit: Math.min(Number(req.query.limit) || 50, 200) });
    res.json({ items: rows });
  } catch (err) {
    req.log.error({ err, route: 'GET /api/payments' }, 'payment handler failed');
    next(err);
  }
});

router.get('/api/payments/:id', requireAuth, async (req, res, next) => {
  try {
    const row = await db.payments.get(req.params.id, req.tenant.id);
    if (!row) return res.status(404).json({ error: 'payment not found' });
    res.json(row);
  } catch (err) {
    req.log.error({ err, route: 'GET /api/payments/:id' }, 'payment handler failed');
    next(err);
  }
});

router.post('/api/payments', requireAuth, async (req, res, next) => {
  try {
    const created = await db.payments.create({ ...req.body, tenantId: req.tenant.id });
    res.status(201).json(created);
  } catch (err) {
    req.log.error({ err, route: 'POST /api/payments' }, 'payment handler failed');
    next(err);
  }
});

router.put('/api/payments/:id', requireAuth, async (req, res, next) => {
  try {
    const updated = await db.payments.update(req.params.id, req.tenant.id, req.body);
    if (!updated) return res.status(404).json({ error: 'payment not found' });
    res.json(updated);
  } catch (err) {
    req.log.error({ err, route: 'PUT /api/payments/:id' }, 'payment handler failed');
    next(err);
  }
});

router.delete('/api/payments/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const removed = await db.payments.remove(req.params.id, req.tenant.id);
    if (!removed) return res.status(404).json({ error: 'payment not found' });
    res.status(204).end();
  } catch (err) {
    req.log.error({ err, route: 'DELETE /api/payments/:id' }, 'payment handler failed');
    next(err);
  }
});

router.get('/api/subscriptions', requireAuth, async (req, res, next) => {
  try {
    const rows = await db.subscriptions.list({ tenantId: req.tenant.id, limit: Math.min(Number(req.query.limit) || 50, 200) });
    res.json({ items: rows });
  } catch (err) {
    req.log.error({ err, route: 'GET /api/subscriptions' }, 'subscription handler failed');
    next(err);
  }
});

router.get('/api/subscriptions/:id', requireAuth, async (req, res, next) => {
  try {
    const row = await db.subscriptions.get(req.params.id, req.tenant.id);
    if (!row) return res.status(404).json({ error: 'subscription not found' });
    res.json(row);
  } catch (err) {
    req.log.error({ err, route: 'GET /api/subscriptions/:id' }, 'subscription handler failed');
    next(err);
  }
});

router.post('/api/subscriptions', requireAuth, async (req, res, next) => {
  try {
    const created = await db.subscriptions.create({ ...req.body, tenantId: req.tenant.id });
    res.status(201).json(created);
  } catch (err) {
    req.log.error({ err, route: 'POST /api/subscriptions' }, 'subscription handler failed');
    next(err);
  }
});

router.put('/api/subscriptions/:id', requireAuth, async (req, res, next) => {
  try {
    const updated = await db.subscriptions.update(req.params.id, req.tenant.id, req.body);
    if (!updated) return res.status(404).json({ error: 'subscription not found' });
    res.json(updated);
  } catch (err) {
    req.log.error({ err, route: 'PUT /api/subscriptions/:id' }, 'subscription handler failed');
    next(err);
  }
});

router.delete('/api/subscriptions/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const removed = await db.subscriptions.remove(req.params.id, req.tenant.id);
    if (!removed) return res.status(404).json({ error: 'subscription not found' });
    res.status(204).end();
  } catch (err) {
    req.log.error({ err, route: 'DELETE /api/subscriptions/:id' }, 'subscription handler failed');
    next(err);
  }
});

router.get('/api/warehouses', requireAuth, async (req, res, next) => {
  try {
    const rows = await db.warehouses.list({ tenantId: req.tenant.id, limit: Math.min(Number(req.query.limit) || 50, 200) });
    res.json({ items: rows });
  } catch (err) {
    req.log.error({ err, route: 'GET /api/warehouses' }, 'warehouse handler failed');
    next(err);
  }
});

router.get('/api/warehouses/:id', requireAuth, async (req, res, next) => {
  try {
    const row = await db.warehouses.get(req.params.id, req.tenant.id);
    if (!row) return res.status(404).json({ error: 'warehouse not found' });
    res.json(row);
  } catch (err) {
    req.log.error({ err, route: 'GET /api/warehouses/:id' }, 'warehouse handler failed');
    next(err);
  }
});

router.post('/api/warehouses', requireAuth, async (req, res, next) => {
  try {
    const created = await db.warehouses.create({ ...req.body, tenantId: req.tenant.id });
    res.status(201).json(created);
  } catch (err) {
    req.log.error({ err, route: 'POST /api/warehouses' }, 'warehouse handler failed');
    next(err);
  }
});

router.put('/api/warehouses/:id', requireAuth, async (req, res, next) => {
  try {
    const updated = await db.warehouses.update(req.params.id, req.tenant.id, req.body);
    if (!updated) return res.status(404).json({ error: 'warehouse not found' });
    res.json(updated);
  } catch (err) {
    req.log.error({ err, route: 'PUT /api/warehouses/:id' }, 'warehouse handler failed');
    next(err);
  }
});

router.delete('/api/warehouses/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const removed = await db.warehouses.remove(req.params.id, req.tenant.id);
    if (!removed) return res.status(404).json({ error: 'warehouse not found' });
    res.status(204).end();
  } catch (err) {
    req.log.error({ err, route: 'DELETE /api/warehouses/:id' }, 'warehouse handler failed');
    next(err);
  }
});

router.get('/api/suppliers', requireAuth, async (req, res, next) => {
  try {
    const rows = await db.suppliers.list({ tenantId: req.tenant.id, limit: Math.min(Number(req.query.limit) || 50, 200) });
    res.json({ items: rows });
  } catch (err) {
    req.log.error({ err, route: 'GET /api/suppliers' }, 'supplier handler failed');
    next(err);
  }
});

router.get('/api/suppliers/:id', requireAuth, async (req, res, next) => {
  try {
    const row = await db.suppliers.get(req.params.id, req.tenant.id);
    if (!row) return res.status(404).json({ error: 'supplier not found' });
    res.json(row);
  } catch (err) {
    req.log.error({ err, route: 'GET /api/suppliers/:id' }, 'supplier handler failed');
    next(err);
  }
});

router.post('/api/suppliers', requireAuth, async (req, res, next) => {
  try {
    const created = await db.suppliers.create({ ...req.body, tenantId: req.tenant.id });
    res.status(201).json(created);
  } catch (err) {
    req.log.error({ err, route: 'POST /api/suppliers' }, 'supplier handler failed');
    next(err);
  }
});

router.put('/api/suppliers/:id', requireAuth, async (req, res, next) => {
  try {
    const updated = await db.suppliers.update(req.params.id, req.tenant.id, req.body);
    if (!updated) return res.status(404).json({ error: 'supplier not found' });
    res.json(updated);
  } catch (err) {
    req.log.error({ err, route: 'PUT /api/suppliers/:id' }, 'supplier handler failed');
    next(err);
  }
});

router.delete('/api/suppliers/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const removed = await db.suppliers.remove(req.params.id, req.tenant.id);
    if (!removed) return res.status(404).json({ error: 'supplier not found' });
    res.status(204).end();
  } catch (err) {
    req.log.error({ err, route: 'DELETE /api/suppliers/:id' }, 'supplier handler failed');
    next(err);
  }
});

router.get('/api/categories', requireAuth, async (req, res, next) => {
  try {
    const rows = await db.categories.list({ tenantId: req.tenant.id, limit: Math.min(Number(req.query.limit) || 50, 200) });
    res.json({ items: rows });
  } catch (err) {
    req.log.error({ err, route: 'GET /api/categories' }, 'categorie handler failed');
    next(err);
  }
});

router.get('/api/categories/:id', requireAuth, async (req, res, next) => {
  try {
    const row = await db.categories.get(req.params.id, req.tenant.id);
    if (!row) return res.status(404).json({ error: 'categorie not found' });
    res.json(row);
  } catch (err) {
    req.log.error({ err, route: 'GET /api/categories/:id' }, 'categorie handler failed');
    next(err);
  }
});

router.post('/api/categories', requireAuth, async (req, res, next) => {
  try {
    const created = await db.categories.create({ ...req.body, tenantId: req.tenant.id });
    res.status(201).json(created);
  } catch (err) {
    req.log.error({ err, route: 'POST /api/categories' }, 'categorie handler failed');
    next(err);
  }
});

router.put('/api/categories/:id', requireAuth, async (req, res, next) => {
  try {
    const updated = await db.categories.update(req.params.id, req.tenant.id, req.body);
    if (!updated) return res.status(404).json({ error: 'categorie not found' });
    res.json(updated);
  } catch (err) {
    req.log.error({ err, route: 'PUT /api/categories/:id' }, 'categorie handler failed');
    next(err);
  }
});

router.delete('/api/categories/:id', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const removed = await db.categories.remove(req.params.id, req.tenant.id);
    if (!removed) return res.status(404).json({ error: 'categorie not found' });
    res.status(204).end();
  } catch (err) {
    req.log.error({ err, route: 'DELETE /api/categories/:id' }, 'categorie handler failed');
    next(err);
  }
});
