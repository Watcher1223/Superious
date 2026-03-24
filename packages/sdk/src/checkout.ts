/**
 * Unified checkout session manager.
 * Normalizes checkout state across ACP (5 states) and UCP (3 states).
 */

import type { CheckoutSession } from './types.js';
import { fromAcpStatus, type AcpCheckoutStatus } from './protocols/acp.js';

// Unified state machine
const STATE_TRANSITIONS: Record<string, string[]> = {
  pending: ['ready', 'canceled'],
  ready: ['processing', 'canceled'],
  processing: ['completed', 'canceled'],
  completed: [],
  canceled: [],
};

export function canTransition(from: string, to: string): boolean {
  return STATE_TRANSITIONS[from]?.includes(to) ?? false;
}

export function normalizeStatus(protocol: string, protocolStatus: string): CheckoutSession['status'] {
  if (protocol === 'acp') return fromAcpStatus(protocolStatus as AcpCheckoutStatus);
  if (protocol === 'ucp') {
    switch (protocolStatus) {
      case 'incomplete': return 'pending';
      case 'requires_escalation': return 'ready';
      case 'ready_for_complete': return 'ready';
      default: return 'pending';
    }
  }
  return 'pending';
}
