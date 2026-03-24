/**
 * AP2 (Agent Payments Protocol) handler -- STUB.
 * AP2 is still v0.1. This file contains types and placeholders.
 *
 * AP2 uses cryptographic mandates:
 * - Intent Mandate: agent authorized to shop within constraints
 * - Cart Mandate: user explicitly authorized this specific transaction
 * - Payment Mandate: shared with payment networks
 */

export interface IntentMandate {
  id: string;
  user_identity: string;    // Verifiable Credential
  merchant_identity: string;
  authorized_methods: string[];
  budget_constraints: { max_amount: number; currency: string };
  ttl: string;              // ISO 8601 duration
  prompt_playback: string;  // agent's understanding of user intent
}

export interface CartMandate {
  id: string;
  user_signature_required: true;
  payment_request: {
    method_data: any[];
  };
  details: {
    order_id: string;
    displayItems: { label: string; amount: { currency: string; value: string } }[];
    total: { label: string; amount: { currency: string; value: string } };
  };
  merchant_signature: string;
  timestamp: string;
}

export interface PaymentMandate {
  payment_mandate_id: string;
  payment_details_id: string;
  payment_details_total: { currency: string; refund_period: string };
  payment_response: {
    token: string;
    shipping: any;
    payer: any;
  };
  merchant_agent: string;
  user_authorization: { signed_attestation: string };
}

// AP2 is v0.1 -- implementation coming when the spec stabilizes
export function createIntentMandate(): never {
  throw new Error('AP2 support coming soon — protocol is still v0.1');
}
