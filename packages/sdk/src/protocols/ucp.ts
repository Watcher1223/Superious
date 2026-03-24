/**
 * UCP (Universal Commerce Protocol) handler.
 * Translates between Superious internal format and Google/Shopify UCP format.
 *
 * UCP uses:
 * - Decentralized discovery via /.well-known/ucp
 * - 3-state checkout: incomplete -> requires_escalation -> ready_for_complete
 * - Flexible payment handlers (Shop Pay, Google Pay, Stripe, custom)
 * - Ed25519/ES256 JWK signing
 */

import type { Product, MerchantProfile } from '../types.js';

export interface UcpWellKnown {
  version: string;  // YYYY-MM-DD
  merchant: {
    name: string;
    description?: string;
    logo_url?: string;
    support_url?: string;
  };
  services: {
    catalog: { url: string };
    checkout: { url: string };
    orders: { url: string };
  };
  capabilities: string[];  // e.g., 'dev.ucp.shopping.checkout'
  payment: {
    handlers: string[];  // e.g., 'stripe', 'shop_pay', 'google_pay'
  };
}

export type UcpCheckoutStatus = 'incomplete' | 'requires_escalation' | 'ready_for_complete';

export interface UcpCheckoutSession {
  id: string;
  line_items: {
    item: { id: string; title: string; price: { amount: number; currency: string } };
    quantity: number;
    totals: { subtotal: number };
  }[];
  buyer?: { full_name?: string; email?: string };
  currency: string;
  status: UcpCheckoutStatus;
  totals: { subtotal: number; discount: number; tax: number; shipping: number; total: number };
  payment?: {
    handlers: string[];
    instruments: any[];
  };
}

/** Generate .well-known/ucp profile from merchant data */
export function generateWellKnown(
  profile: MerchantProfile,
  baseUrl: string,
): UcpWellKnown {
  return {
    version: '2026-01-01',
    merchant: {
      name: profile.name,
    },
    services: {
      catalog: { url: `${baseUrl}/ucp/products` },
      checkout: { url: `${baseUrl}/ucp/checkout-sessions` },
      orders: { url: `${baseUrl}/ucp/orders` },
    },
    capabilities: [
      'dev.ucp.shopping.checkout',
      'dev.ucp.shopping.fulfillment',
    ],
    payment: {
      handlers: ['stripe', 'google_pay'],
    },
  };
}

/** Convert internal product to UCP catalog format */
export function toUcpProduct(product: Product): object {
  return {
    id: product.id,
    title: product.name,
    description: product.description,
    price: { amount: Math.round(product.price * 100), currency: product.currency },
    image_url: product.imageUrl,
    available: product.available,
    variants: product.variants?.map(v => ({
      id: v.id,
      title: v.name,
      price: v.price ? { amount: Math.round(v.price * 100), currency: product.currency } : undefined,
      available: v.available,
    })),
  };
}
