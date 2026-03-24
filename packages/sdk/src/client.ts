/**
 * SuperiousClient — the merchant-facing SDK.
 *
 * One integration. Every AI agent can buy from your store.
 *
 * Usage:
 *   import { Superious } from 'superious';
 *   const sp = new Superious({ apiKey: 'sp_live_xxx' });
 *   await sp.connect({ platform: 'shopify', storeUrl: 'https://mystore.com' });
 */

import type { SuperiousConfig, Product, CheckoutSession, MerchantProfile } from './types.js';

const DEFAULT_API_URL = 'https://api.superious.dev';

export class Superious {
  private apiKey: string;
  private apiUrl: string;
  private merchantId: string | null = null;

  constructor(config: SuperiousConfig) {
    this.apiKey = config.apiKey;
    this.apiUrl = config.apiUrl || DEFAULT_API_URL;
  }

  /**
   * Connect your store. Superious handles the rest:
   * - Submits products to OpenAI catalog (ACP)
   * - Generates .well-known/ucp profile (UCP)
   * - Exposes A2A agent cards (AP2)
   */
  async connect(options: {
    platform: 'shopify' | 'woocommerce' | 'custom';
    storeUrl: string;
    stripeKey?: string;
  }): Promise<{ merchantId: string; protocols: string[] }> {
    const resp = await this._post('/merchants/connect', options);
    this.merchantId = resp.merchantId;
    return resp;
  }

  /**
   * Sync your product catalog. Call after adding/updating products.
   */
  async syncProducts(products?: Product[]): Promise<{ synced: number; protocols: string[] }> {
    return this._post('/merchants/sync', { merchantId: this.merchantId, products });
  }

  /**
   * Get all checkout sessions (from any protocol).
   */
  async getCheckouts(options?: { status?: string; limit?: number }): Promise<CheckoutSession[]> {
    const params = new URLSearchParams();
    if (options?.status) params.set('status', options.status);
    if (options?.limit) params.set('limit', String(options.limit));
    return this._get(`/checkouts?${params}`);
  }

  /**
   * Get a single checkout session.
   */
  async getCheckout(id: string): Promise<CheckoutSession> {
    return this._get(`/checkouts/${id}`);
  }

  /**
   * Get your merchant profile (UCP .well-known data).
   */
  async getProfile(): Promise<MerchantProfile> {
    return this._get(`/merchants/${this.merchantId}/profile`);
  }

  /**
   * Get transaction stats.
   */
  async getStats(period: 'day' | 'week' | 'month' = 'week'): Promise<{
    totalTransactions: number;
    totalRevenue: number;
    byProtocol: Record<string, { count: number; revenue: number }>;
    byAgent: Record<string, { count: number; revenue: number }>;
  }> {
    return this._get(`/merchants/${this.merchantId}/stats?period=${period}`);
  }

  // Internal HTTP methods
  private async _get(path: string): Promise<any> {
    const resp = await fetch(`${this.apiUrl}${path}`, {
      headers: { 'Authorization': `Bearer ${this.apiKey}`, 'Content-Type': 'application/json' },
    });
    if (!resp.ok) throw new Error(`Superious API error: ${resp.status} ${await resp.text()}`);
    return resp.json();
  }

  private async _post(path: string, body: any): Promise<any> {
    const resp = await fetch(`${this.apiUrl}${path}`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${this.apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!resp.ok) throw new Error(`Superious API error: ${resp.status} ${await resp.text()}`);
    return resp.json();
  }
}
