import { randomUUID } from 'crypto';
import type { CheckoutSession, Product, MerchantProfile } from '@superious/sdk';

interface MerchantRecord extends MerchantProfile {
  stripeKey?: string;
}

class InMemoryDB {
  private merchants = new Map<string, MerchantRecord>();
  private products = new Map<string, Product[]>();  // merchantId -> products
  private checkouts = new Map<string, CheckoutSession>();

  createMerchant(data: { platform: string; storeUrl: string; stripeKey?: string }): MerchantRecord {
    const id = `m_${randomUUID().slice(0, 8)}`;
    const merchant: MerchantRecord = {
      id, name: data.storeUrl, storeUrl: data.storeUrl, platform: data.platform,
      stripeKey: data.stripeKey, productCount: 0,
      protocols: { acp: { enabled: true, catalogSubmitted: false }, ucp: { enabled: true, wellKnownUrl: '' }, ap2: { enabled: false } },
    };
    this.merchants.set(id, merchant);
    return merchant;
  }

  getMerchant(id: string): MerchantRecord | undefined { return this.merchants.get(id); }

  setProducts(merchantId: string, products: Product[]) {
    this.products.set(merchantId, products);
    const m = this.merchants.get(merchantId);
    if (m) m.productCount = products.length;
  }

  getProducts(merchantId: string): Product[] { return this.products.get(merchantId) || []; }

  createCheckout(data: { protocol: string; agent: string; items: any[]; buyer?: any }): CheckoutSession {
    const id = `cs_${randomUUID().slice(0, 12)}`;
    const session: CheckoutSession = {
      id, protocol: data.protocol as any, agent: data.agent, status: 'pending',
      items: data.items, buyer: data.buyer,
      total: { subtotal: 0, tax: 0, shipping: 0, total: 0, currency: 'USD' },
      createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    };
    this.checkouts.set(id, session);
    return session;
  }

  getCheckout(id: string): CheckoutSession | undefined { return this.checkouts.get(id); }

  updateCheckout(id: string, updates: Partial<CheckoutSession>) {
    const session = this.checkouts.get(id);
    if (session) Object.assign(session, updates, { updatedAt: new Date().toISOString() });
  }

  getCheckoutsByMerchant(_merchantId: string): CheckoutSession[] {
    return Array.from(this.checkouts.values());
  }
}

export const db = new InMemoryDB();
