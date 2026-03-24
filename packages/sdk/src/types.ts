export interface SuperiousConfig {
  apiKey: string;
  apiUrl?: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  imageUrl?: string;
  category?: string;
  available: boolean;
  variants?: ProductVariant[];
  metadata?: Record<string, string>;
}

export interface ProductVariant {
  id: string;
  name: string;
  price?: number;
  available: boolean;
}

export interface CheckoutSession {
  id: string;
  protocol: 'acp' | 'ucp' | 'ap2';
  agent: string;         // which AI agent initiated (chatgpt, gemini, custom)
  status: 'pending' | 'ready' | 'processing' | 'completed' | 'canceled';
  items: CheckoutItem[];
  buyer?: BuyerInfo;
  total: { subtotal: number; tax: number; shipping: number; total: number; currency: string };
  payment?: PaymentInfo;
  createdAt: string;
  updatedAt: string;
}

export interface CheckoutItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
}

export interface BuyerInfo {
  name?: string;
  email?: string;
  shippingAddress?: Address;
}

export interface Address {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface PaymentInfo {
  provider: string;       // stripe, shopify_payments, etc.
  method: string;         // card, google_pay, shop_pay, etc.
  status: 'pending' | 'authorized' | 'captured' | 'failed';
  transactionId?: string;
}

export interface MerchantProfile {
  id: string;
  name: string;
  storeUrl: string;
  platform: string;
  protocols: {
    acp: { enabled: boolean; catalogSubmitted: boolean };
    ucp: { enabled: boolean; wellKnownUrl: string };
    ap2: { enabled: boolean };
  };
  productCount: number;
}
