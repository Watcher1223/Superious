import express from 'express';
import cors from 'cors';
import { acpRouter } from './routes/acp.js';
import { ucpRouter } from './routes/ucp.js';
import { merchantRouter } from './routes/merchants.js';
import { webhookRouter } from './routes/webhooks.js';
import { authMiddleware } from './middleware/auth.js';
import { protocolDetect } from './middleware/protocol-detect.js';

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', version: '0.1.0', protocols: ['acp', 'ucp', 'ap2'] });
});

// Protocol-specific routes (agents hit these)
app.use('/acp', protocolDetect('acp'), acpRouter);
app.use('/ucp', protocolDetect('ucp'), ucpRouter);

// Merchant management (merchants hit these)
app.use('/merchants', authMiddleware, merchantRouter);

// Webhooks (payment providers hit these)
app.use('/webhooks', webhookRouter);

// .well-known UCP discovery (agents discover merchants here)
app.get('/.well-known/ucp/:merchantId', async (req, res) => {
  const { db } = await import('./db.js');
  const merchant = db.getMerchant(req.params.merchantId);
  if (!merchant) { res.status(404).json({ error: 'Merchant not found' }); return; }

  const { generateWellKnown } = await import('@superious/sdk/protocols/ucp');
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  res.json(generateWellKnown(merchant, `${baseUrl}/ucp/${merchant.id}`));
});

app.listen(PORT, () => {
  console.log(`Superious middleware running on port ${PORT}`);
  console.log(`  ACP endpoints: http://localhost:${PORT}/acp/checkouts`);
  console.log(`  UCP discovery: http://localhost:${PORT}/.well-known/ucp/:merchantId`);
  console.log(`  Merchant API:  http://localhost:${PORT}/merchants`);
});

export default app;
