import { Superious } from '@superious/sdk';

async function main() {
  const sp = new Superious({
    apiKey: 'sp_live_demo456',
    apiUrl: 'http://localhost:3000',  // Local dev server
  });

  // Connect a custom API (not Shopify/WooCommerce)
  const { merchantId, protocols } = await sp.connect({
    platform: 'custom',
    storeUrl: 'https://api.mystore.com',
  });

  console.log(`Connected! Merchant: ${merchantId}`);
  console.log(`Active protocols: ${protocols.join(', ')}`);

  // Sync products from your custom API
  await sp.syncProducts([
    {
      id: 'api_prod_1',
      name: 'Premium API Access',
      description: '1000 API calls per month',
      price: 49.99,
      currency: 'USD',
      available: true,
      category: 'digital',
      variants: [
        { id: 'basic', name: 'Basic (1k calls)', price: 49.99, available: true },
        { id: 'pro', name: 'Pro (10k calls)', price: 199.99, available: true },
        { id: 'enterprise', name: 'Enterprise (unlimited)', price: 999.99, available: true },
      ],
    },
  ]);

  console.log('Products synced!');

  // Monitor checkouts from AI agents
  const checkouts = await sp.getCheckouts({ status: 'completed', limit: 10 });
  for (const checkout of checkouts) {
    console.log(`[${checkout.protocol}] ${checkout.agent}: $${checkout.total.total} - ${checkout.status}`);
  }
}

main().catch(console.error);
