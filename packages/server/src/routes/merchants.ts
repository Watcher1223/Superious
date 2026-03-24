import { Router } from 'express';
import { db } from '../db.js';

export const merchantRouter = Router();

// POST /merchants/connect — Register a new merchant
merchantRouter.post('/connect', async (req, res) => {
  const { platform, storeUrl, stripeKey } = req.body;
  const merchant = db.createMerchant({ platform, storeUrl, stripeKey });
  res.json({ merchantId: merchant.id, protocols: ['acp', 'ucp'] });
});

// POST /merchants/sync — Sync product catalog
merchantRouter.post('/sync', async (req, res) => {
  const { merchantId, products } = req.body;
  if (products) db.setProducts(merchantId, products);
  // TODO: Submit to OpenAI catalog (ACP), generate .well-known (UCP)
  res.json({ synced: products?.length || 0, protocols: ['acp', 'ucp'] });
});

// GET /merchants/:id/stats
merchantRouter.get('/:id/stats', async (req, res) => {
  const checkouts = db.getCheckoutsByMerchant(req.params.id);
  const completed = checkouts.filter(c => c.status === 'completed');
  res.json({
    totalTransactions: completed.length,
    totalRevenue: completed.reduce((sum, c) => sum + c.total.total, 0),
    byProtocol: {
      acp: { count: completed.filter(c => c.protocol === 'acp').length, revenue: 0 },
      ucp: { count: completed.filter(c => c.protocol === 'ucp').length, revenue: 0 },
    },
  });
});
