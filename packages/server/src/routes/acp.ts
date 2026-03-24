import { Router } from 'express';
import { db } from '../db.js';
import { toAcpStatus } from '@superious/sdk/protocols/acp';

export const acpRouter = Router();

// POST /acp/checkouts — Create checkout session (ACP format)
acpRouter.post('/checkouts', async (req, res) => {
  const { items, buyer, fulfillment_address: _fulfillmentAddress } = req.body;
  const session = db.createCheckout({
    protocol: 'acp',
    agent: req.headers['user-agent'] || 'unknown',
    items: items.map((i: any) => ({ productId: i.sku, name: i.sku, quantity: i.quantity, price: 0 })),
    buyer: buyer ? { name: buyer.name, email: buyer.email } : undefined,
  });
  res.status(201).json({
    id: session.id,
    status: toAcpStatus(session.status),
    line_items: session.items,
    totals: session.total,
  });
});

// GET /acp/checkouts/:id
acpRouter.get('/checkouts/:id', async (req, res) => {
  const session = db.getCheckout(req.params.id);
  if (!session) { res.status(404).json({ error: 'Not found' }); return; }
  res.json({ id: session.id, status: toAcpStatus(session.status), line_items: session.items, totals: session.total });
});

// POST /acp/checkouts/:id/complete — Complete with payment
acpRouter.post('/checkouts/:id/complete', async (req, res) => {
  const session = db.getCheckout(req.params.id);
  if (!session) { res.status(404).json({ error: 'Not found' }); return; }
  const { payment_data } = req.body;
  // TODO: Process Stripe SPT token (payment_data.token)
  db.updateCheckout(session.id, { status: 'completed', payment: { provider: payment_data?.provider || 'stripe', method: 'card', status: 'captured' } });
  res.json({ id: session.id, status: 'completed' });
});

// POST /acp/checkouts/:id/cancel
acpRouter.post('/checkouts/:id/cancel', async (req, res) => {
  db.updateCheckout(req.params.id, { status: 'canceled' });
  res.json({ id: req.params.id, status: 'canceled' });
});
