/**
 * Checkout session manager service.
 * Handles unified checkout state across protocols.
 *
 * TODO: Implement full checkout state machine
 * TODO: Add webhook notifications on state changes
 */

import { db } from '../db.js';
import type { CheckoutSession } from '@superious/sdk';

export class CheckoutService {
  getSession(id: string): CheckoutSession | undefined {
    return db.getCheckout(id);
  }

  updateStatus(id: string, status: CheckoutSession['status']): void {
    db.updateCheckout(id, { status });
  }
}

export const checkoutService = new CheckoutService();
