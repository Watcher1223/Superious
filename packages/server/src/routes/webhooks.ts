import { Router } from 'express';

export const webhookRouter = Router();

// POST /webhooks/stripe — Handle Stripe payment events
webhookRouter.post('/stripe', async (req, res) => {
  // TODO: Verify Stripe signature, process payment events
  console.log('Stripe webhook:', req.body.type);
  res.json({ received: true });
});

// POST /webhooks/shopify — Handle Shopify order events
webhookRouter.post('/shopify', async (req, res) => {
  console.log('Shopify webhook:', req.headers['x-shopify-topic']);
  res.json({ received: true });
});
