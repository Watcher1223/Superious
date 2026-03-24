import { Router } from 'express';
import { db } from '../db.js';

export const ucpRouter = Router();

// GET /ucp/:merchantId/products — Product catalog
ucpRouter.get('/:merchantId/products', async (req, res) => {
  const products = db.getProducts(req.params.merchantId);
  res.json({ products });
});

// POST /ucp/:merchantId/checkout-sessions — Create UCP checkout
ucpRouter.post('/:merchantId/checkout-sessions', async (req, res) => {
  const { line_items, buyer } = req.body;
  const session = db.createCheckout({
    protocol: 'ucp',
    agent: (req.headers['ucp-agent'] as string) || 'unknown',
    items: (line_items || []).map((i: any) => ({
      productId: i.item?.id, name: i.item?.title, quantity: i.quantity, price: i.item?.price?.amount / 100,
    })),
    buyer: buyer ? { name: buyer.full_name, email: buyer.email } : undefined,
  });
  res.status(201).json({ id: session.id, status: 'incomplete', line_items: session.items, totals: session.total });
});

// POST /ucp/:merchantId/checkout-sessions/:id/complete
ucpRouter.post('/:merchantId/checkout-sessions/:id/complete', async (req, res) => {
  const session = db.getCheckout(req.params.id);
  if (!session) { res.status(404).json({ error: 'Not found' }); return; }
  db.updateCheckout(session.id, { status: 'completed' });
  res.json({ id: session.id, status: 'completed' });
});
