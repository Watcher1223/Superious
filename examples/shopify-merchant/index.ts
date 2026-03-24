import { Superious } from '@superious/sdk';

async function main() {
  const sp = new Superious({ apiKey: 'sp_live_demo123' });

  // Connect your Shopify store
  const { merchantId, protocols } = await sp.connect({
    platform: 'shopify',
    storeUrl: 'https://my-store.myshopify.com',
    stripeKey: 'sk_test_xxx',
  });

  console.log(`Connected! Merchant: ${merchantId}`);
  console.log(`Active protocols: ${protocols.join(', ')}`);

  // Sync your products
  await sp.syncProducts([
    { id: 'prod_1', name: 'Classic T-Shirt', description: 'Comfortable cotton tee', price: 29.99, currency: 'USD', available: true },
    { id: 'prod_2', name: 'Denim Jacket', description: 'Vintage wash denim', price: 89.99, currency: 'USD', available: true },
  ]);

  console.log('Products synced to ACP (ChatGPT) + UCP (Gemini)');

  // Check transactions
  const stats = await sp.getStats('week');
  console.log(`This week: ${stats.totalTransactions} orders, $${stats.totalRevenue} revenue`);
}

main().catch(console.error);
