# Superious

One SDK. Every AI agent can buy from your store.

Superious is middleware that bridges the three agent commerce protocols — [ACP](https://developers.openai.com/commerce) (OpenAI + Stripe), [UCP](https://ucp.dev) (Google + Shopify), and [AP2](https://ap2-protocol.org) (Google) — so merchants integrate once and sell to every AI agent.

## Quick Start

```bash
git clone https://github.com/Watcher1223/Superious.git
cd Superious
npm install --workspaces
npm run dev
```

Server starts at `http://localhost:3000`.

## Test It

```bash
# ACP agent creates a checkout (ChatGPT protocol)
curl -X POST http://localhost:3000/acp/checkouts \
  -H "Content-Type: application/json" \
  -d '{"items": [{"sku": "tshirt_01", "quantity": 1}]}'

# UCP agent discovers the merchant (Gemini protocol)
curl http://localhost:3000/.well-known/ucp/MERCHANT_ID

# UCP agent creates a checkout
curl -X POST http://localhost:3000/ucp/MERCHANT_ID/checkout-sessions \
  -H "Content-Type: application/json" \
  -d '{"line_items": [{"item": {"id": "tshirt_01", "title": "T-Shirt", "price": {"amount": 2999, "currency": "USD"}}, "quantity": 1}]}'

# Register a merchant
curl -X POST http://localhost:3000/merchants/connect \
  -H "Authorization: Bearer sp_live_test" \
  -H "Content-Type: application/json" \
  -d '{"platform": "shopify", "storeUrl": "https://my-store.myshopify.com"}'
```

## Merchant SDK

```typescript
import { Superious } from '@superious/sdk';

const sp = new Superious({ apiKey: 'sp_live_xxx' });

await sp.connect({
  platform: 'shopify',
  storeUrl: 'https://my-store.myshopify.com',
});

await sp.syncProducts([
  { id: 'tshirt_01', name: 'Classic Tee', description: 'Cotton tee', price: 29.99, currency: 'USD', available: true },
]);

// Done. ChatGPT (ACP) and Gemini (UCP) agents can now purchase from your store.
```

## What It Does

```
AI Agents (ChatGPT, Gemini, Custom)
    |          |         |
   ACP        UCP       AP2
    |          |         |
    v          v         v
+-------------------------------+
|          Superious             |
|                                |
|  Protocol Router               |
|    ACP checkout (5 states)     |
|    UCP checkout (3 states)     |
|    State machine translation   |
|                                |
|  Unified Catalog               |
|    One product feed -> all     |
|    protocols                   |
|                                |
|  Payment Bridge                |
|    Stripe SPT <-> mandates     |
|    Multi-PSP support           |
|                                |
+---------------+----------------+
                |
        +-------+-------+
        |               |
     Shopify        Custom API
```

## Protocols

| Protocol | Agent | Discovery | Payment | Status |
|----------|-------|-----------|---------|--------|
| ACP | ChatGPT | Centralized catalog (OpenAI) | Stripe SPT tokens | Working |
| UCP | Gemini, any agent | `.well-known/ucp` | Shop Pay, Google Pay, Stripe | Working |
| AP2 | A2A agents | Agent Cards | Cryptographic mandates | Stub (v0.1) |

## Project Structure

```
packages/
  sdk/          @superious/sdk — merchant-facing TypeScript SDK
  server/       @superious/server — Express middleware (protocol routing, checkout, payments)
  dashboard/    @superious/dashboard — transaction monitoring UI (coming soon)
examples/
  shopify-merchant/   Connect a Shopify store
  custom-api/         Connect a custom API
```

## API Routes

| Route | Method | Description |
|-------|--------|-------------|
| `/health` | GET | Server status |
| `/acp/checkouts` | POST | Create ACP checkout session |
| `/acp/checkouts/:id` | GET | Get ACP checkout |
| `/acp/checkouts/:id/complete` | POST | Complete with Stripe SPT |
| `/acp/checkouts/:id/cancel` | POST | Cancel checkout |
| `/.well-known/ucp/:merchantId` | GET | UCP merchant discovery |
| `/ucp/:merchantId/products` | GET | UCP product catalog |
| `/ucp/:merchantId/checkout-sessions` | POST | Create UCP checkout |
| `/ucp/:merchantId/checkout-sessions/:id/complete` | POST | Complete UCP checkout |
| `/merchants/connect` | POST | Register merchant |
| `/merchants/sync` | POST | Sync product catalog |
| `/merchants/:id/stats` | GET | Transaction stats |
| `/webhooks/stripe` | POST | Stripe payment events |
| `/webhooks/shopify` | POST | Shopify order events |

## Development

```bash
npm install --workspaces
npm run dev                    # Start server (port 3000)
npm run build                  # Build all packages
```

## License

MIT
