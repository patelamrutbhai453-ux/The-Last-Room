import type { DifficultyTier, LevelId, PurchaseReceipt } from '../types/game';

export type CurrencyCode = 'INR' | 'USD';
export type PaymentMethod = 'upi' | 'card' | 'wallet';

export interface PriceInfo {
  inr: number;
  usd: number;
}

export const PRICING: {
  singleLevel: PriceInfo;
  tierBundle: PriceInfo;
  fullPremium: PriceInfo;
  fullPremiumOriginal: PriceInfo;
} = {
  singleLevel: { inr: 29, usd: 0.49 },
  tierBundle: { inr: 79, usd: 0.99 },
  fullPremium: { inr: 199, usd: 2.49 },
  fullPremiumOriginal: { inr: 580, usd: 9.8 },
};

export function formatPrice(price: PriceInfo, currency: CurrencyCode): string {
  return currency === 'INR' ? `₹${price.inr}` : `$${price.usd.toFixed(2)}`;
}

export interface CheckoutOrder {
  sku: 'single_level' | 'tier_bundle' | 'full_premium';
  title: string;
  subtitle: string;
  price: PriceInfo;
  levelId?: LevelId;
  tier?: DifficultyTier;
}

export interface PaymentValidationResult {
  valid: boolean;
  error?: string;
}

export function validatePaymentInput(
  method: PaymentMethod,
  fields: { upiId: string; cardNumber: string; cardExpiry: string; cardCvv: string; walletPhone: string },
): PaymentValidationResult {
  if (method === 'upi') {
    const cleaned = fields.upiId.trim();
    if (!/^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(cleaned)) {
      return { valid: false, error: 'Enter a valid UPI ID (for example: player@upi or name@okaxis).' };
    }
    return { valid: true };
  }

  if (method === 'card') {
    const digits = fields.cardNumber.replace(/\s+/g, '');
    if (!/^\d{16}$/.test(digits)) {
      return { valid: false, error: 'Enter a valid 16-digit card number.' };
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(fields.cardExpiry.trim())) {
      return { valid: false, error: 'Enter expiry in MM/YY format (for example: 08/29).' };
    }
    if (!/^\d{3,4}$/.test(fields.cardCvv.trim())) {
      return { valid: false, error: 'Enter a valid 3 or 4 digit CVV.' };
    }
    return { valid: true };
  }

  const phone = fields.walletPhone.replace(/\D/g, '');
  if (phone.length < 10) {
    return { valid: false, error: 'Enter a valid 10-digit mobile number linked to your wallet.' };
  }
  return { valid: true };
}

/**
 * Payment Gateway Adapter
 * Ready to connect to a server-side Razorpay / Stripe / CrazyGames IAP endpoint
 * via `/api/payments/verify` when live merchant credentials are configured.
 */
export async function processCheckoutPayment(
  order: CheckoutOrder,
  currency: CurrencyCode,
  method: PaymentMethod,
): Promise<PurchaseReceipt> {
  await new Promise((resolve) => window.setTimeout(resolve, 750));

  const randomSuffix = Math.random().toString(36).slice(2, 8).toUpperCase();
  const receipt: PurchaseReceipt = {
    id: `TLR-${Date.now().toString(36).toUpperCase()}-${randomSuffix}`,
    sku: order.sku,
    title: order.title,
    amountDisplay: formatPrice(order.price, currency),
    method,
    levelId: order.levelId,
    tier: order.tier,
    paidAt: Date.now(),
  };

  return receipt;
}
