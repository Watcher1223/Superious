/**
 * ACP (Agentic Commerce Protocol) handler.
 * Translates between Superious internal format and OpenAI/Stripe ACP format.
 *
 * ACP uses:
 * - Centralized product catalog (feeds submitted to OpenAI)
 * - 5-state checkout: not_ready -> ready -> in_progress -> completed/canceled
 * - Stripe Shared Payment Tokens (SPT) for payment
 */

import type { CheckoutSession, Product } from '../types.js';

// ACP checkout states
export type AcpCheckoutStatus =
  | 'not_ready_for_payment'
  | 'ready_for_payment'
  | 'in_progress'
  | 'completed'
  | 'canceled';

export interface AcpCheckoutRequest {
  items: { sku: string; quantity: number }[];
  buyer?: { name?: string; email?: string };
  fulfillment_address?: {
    line1: string; line2?: string; city: string;
    state: string; postal_code: string; country: string;
  };
}

export interface AcpCheckoutResponse {
  id: string;
  status: AcpCheckoutStatus;
  line_items: { sku: string; quantity: number; unit_amount: number; currency: string }[];
  totals: { subtotal: number; tax: number; shipping: number; total: number; currency: string };
  fulfillment_options?: { id: string; name: string; amount: number }[];
}

export interface AcpPaymentData {
  token: string;       // Stripe SPT (vt_...)
  provider: string;    // 'stripe'
  billing_address?: any;
}

/** Convert internal product to ACP product feed format */
export function toAcpProductFeed(products: Product[]): object[] {
  return products.map(p => ({
    external_id: p.id,
    title: p.name,
    description: p.description,
    price: { amount: Math.round(p.price * 100), currency: p.currency },
    image_url: p.imageUrl,
    category: p.category,
    availability: p.available ? 'in_stock' : 'out_of_stock',
    variants: p.variants?.map(v => ({
      external_id: v.id,
      title: v.name,
      price: v.price ? { amount: Math.round(v.price * 100), currency: p.currency } : undefined,
      availability: v.available ? 'in_stock' : 'out_of_stock',
    })),
  }));
}

/** Convert ACP checkout status to internal status */
export function fromAcpStatus(status: AcpCheckoutStatus): CheckoutSession['status'] {
  switch (status) {
    case 'not_ready_for_payment': return 'pending';
    case 'ready_for_payment': return 'ready';
    case 'in_progress': return 'processing';
    case 'completed': return 'completed';
    case 'canceled': return 'canceled';
    default: return 'pending';
  }
}

/** Convert internal status to ACP checkout status */
export function toAcpStatus(status: CheckoutSession['status']): AcpCheckoutStatus {
  switch (status) {
    case 'pending': return 'not_ready_for_payment';
    case 'ready': return 'ready_for_payment';
    case 'processing': return 'in_progress';
    case 'completed': return 'completed';
    case 'canceled': return 'canceled';
    default: return 'not_ready_for_payment';
  }
}
