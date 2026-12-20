import type { DifficultyTier, LevelId, PurchaseReceipt } from '../types/game';

export type CurrencyCode = 'INR' | 'USD';
export type PaymentMethod = 'upi' | 'card' | 'wallet' | 'razorpay';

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

export interface RazorpayOrderResponse {
  orderId: string;
  amount: number;
  currency: CurrencyCode;
  keyId: string;
  sku: CheckoutOrder['sku'];
  title: string;
}

export interface RazorpayHandlerPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface RazorpayVerifyResponse {
  verified: boolean;
  receipt?: PurchaseReceipt;
  error?: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

export const PAYMENT_ERROR_CODES = {
  NOT_CONFIGURED: 'PAYMENT_NOT_CONFIGURED',
  CANCELLED: 'PAYMENT_CANCELLED',
  VERIFICATION_FAILED: 'PAYMENT_VERIFICATION_FAILED',
} as const;

export class PaymentError extends Error {
  public readonly code: string;
  constructor(message: string, code = 'PAYMENT_ERROR') {
    super(message);
    this.name = 'PaymentError';
    this.code = code;
  }
}

/**
 * Resolves the configured HTTPS payment verification server base URL.
 * Returns empty string on `file://` (offline APK) unless VITE_PAYMENT_API_BASE_URL is configured.
 */
export function getPaymentApiBaseUrl(): string {
  const configured = (import.meta.env.VITE_PAYMENT_API_BASE_URL ?? '').trim().replace(/\/+$/, '');
  if (configured) {
    try {
      const parsed = new URL(configured);
      if (parsed.protocol === 'https:' || (parsed.protocol === 'http:' && (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1'))) {
        return parsed.origin + parsed.pathname.replace(/\/+$/, '');
      }
    } catch {
      return '';
    }
    return '';
  }

  if (typeof window !== 'undefined' && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    return '';
  }
  return '';
}

export function isSameOriginUnavailable(): boolean {
  if (typeof window === 'undefined') return true;
  const configured = (import.meta.env.VITE_PAYMENT_API_BASE_URL ?? '').trim();
  if (configured) return false;
  return window.location.protocol === 'file:';
}

let razorpayScriptPromise: Promise<void> | null = null;

export function loadRazorpayCheckoutScript(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new PaymentError('Razorpay Checkout requires a browser environment.'));
  }
  if (typeof window.Razorpay === 'function') {
    return Promise.resolve();
  }
  if (razorpayScriptPromise) {
    return razorpayScriptPromise;
  }

  razorpayScriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => {
          razorpayScriptPromise = null;
          reject(new PaymentError('Unable to load Razorpay Checkout. Check your internet connection.'));
        },
        { once: true },
      );
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.onload = () => resolve();
    script.onerror = () => {
      razorpayScriptPromise = null;
      reject(new PaymentError('Unable to load Razorpay Checkout. Check your internet connection.'));
    };
    document.head.appendChild(script);
  });

  return razorpayScriptPromise;
}

export interface PaymentStatusResult {
  configured: boolean;
  mode: 'live' | 'test' | 'unconfigured';
  reason?: string;
}

/**
 * Checks whether the server-side Razorpay verification endpoint is reachable and configured.
 */
export async function checkPaymentGatewayStatus(): Promise<PaymentStatusResult> {
  if (isSameOriginUnavailable()) {
    return {
      configured: false,
      mode: 'unconfigured',
      reason: 'Payment server URL is not configured for this offline build yet.',
    };
  }

  const base = getPaymentApiBaseUrl();
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 4500);
    const res = await fetch(`${base}/api/payments/status`, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    window.clearTimeout(timer);

    if (!res.ok) {
      return {
        configured: false,
        mode: 'unconfigured',
        reason: 'Razorpay verification server is not yet active.',
      };
    }

    const data = (await res.json()) as Partial<PaymentStatusResult>;
    return {
      configured: Boolean(data.configured),
      mode: data.mode === 'live' || data.mode === 'test' ? data.mode : 'unconfigured',
      reason: data.reason,
    };
  } catch {
    return {
      configured: false,
      mode: 'unconfigured',
      reason: 'Razorpay verification server is offline or pending live KYC activation.',
    };
  }
}

export function validateCustomerEmail(email: string): { valid: boolean; error?: string } {
  const cleaned = email.trim();
  if (!cleaned) return { valid: true };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
    return { valid: false, error: 'Enter a valid email address for your payment receipt.' };
  }
  return { valid: true };
}

/**
 * Validates that a PurchaseReceipt carries verified server-issued Razorpay payment proof.
 */
export function isVerifiedReceipt(receipt: PurchaseReceipt | null | undefined): boolean {
  if (!receipt || receipt.verified !== true) return false;
  if (
    typeof receipt.razorpayOrderId !== 'string' ||
    !/^order_[A-Za-z0-9]+$/.test(receipt.razorpayOrderId)
  ) {
    return false;
  }
  if (
    typeof receipt.razorpayPaymentId !== 'string' ||
    !/^pay_[A-Za-z0-9]+$/.test(receipt.razorpayPaymentId)
  ) {
    return false;
  }
  return true;
}

/**
 * Executes real Razorpay Standard Checkout backed by strict server-side order creation
 * and HMAC-SHA256 signature verification.
 *
 * SECURITY GUARANTEE:
 * - Never trusts client-entered UPI IDs, card numbers, or phone numbers.
 * - Never simulates approval or generates fake receipts.
 * - Resolves ONLY after `/api/payments/verify` confirms the payment signature & capture status.
 */
export async function processCheckoutPayment(
  order: CheckoutOrder,
  currency: CurrencyCode,
  _method: PaymentMethod,
  customerEmail?: string,
): Promise<PurchaseReceipt> {
  if (isSameOriginUnavailable()) {
    throw new PaymentError(
      'Real Razorpay checkout requires an active payment server. Once KYC is approved and the server URL is connected, payments will process and unlock automatically.',
      PAYMENT_ERROR_CODES.NOT_CONFIGURED,
    );
  }

  const base = getPaymentApiBaseUrl();

  // Step 1: Create authoritative Razorpay Order on the server (server calculates exact amount from SKU)
  let serverOrder: RazorpayOrderResponse;
  try {
    const createRes = await fetch(`${base}/api/payments/create-order`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sku: order.sku,
        currency,
        levelId: order.levelId,
        tier: order.tier,
      }),
    });

    const createJson = (await createRes.json().catch(() => ({}))) as Partial<RazorpayOrderResponse> & {
      error?: string;
    };

    if (!createRes.ok || !createJson.orderId || !createJson.keyId || !createJson.amount) {
      throw new PaymentError(
        createJson.error ||
          'Razorpay live payment server is not ready yet. Premium remains locked until verified payment succeeds.',
        createRes.status === 503
          ? PAYMENT_ERROR_CODES.NOT_CONFIGURED
          : 'ORDER_CREATION_FAILED',
      );
    }

    serverOrder = {
      orderId: createJson.orderId,
      amount: createJson.amount,
      currency: createJson.currency ?? currency,
      keyId: createJson.keyId,
      sku: createJson.sku ?? order.sku,
      title: createJson.title ?? order.title,
    };
  } catch (err) {
    if (err instanceof PaymentError) throw err;
    throw new PaymentError(
      'Could not reach the payment verification server. Please check your connection or complete Razorpay KYC server setup.',
      PAYMENT_ERROR_CODES.NOT_CONFIGURED,
    );
  }

  // Step 2: Load official Razorpay Standard Checkout SDK
  await loadRazorpayCheckoutScript();
  if (typeof window.Razorpay !== 'function') {
    throw new PaymentError('Razorpay Checkout failed to initialize. Please try again.');
  }

  // Step 3: Launch Razorpay Checkout modal and await genuine payment callback
  const payload = await new Promise<RazorpayHandlerPayload>((resolve, reject) => {
    let settled = false;
    const RazorpayCtor = window.Razorpay!;
    const instance = new RazorpayCtor({
      key: serverOrder.keyId,
      amount: serverOrder.amount,
      currency: serverOrder.currency,
      name: 'THE LAST ROOM',
      description: serverOrder.title,
      order_id: serverOrder.orderId,
      prefill: customerEmail?.trim() ? { email: customerEmail.trim() } : undefined,
      theme: { color: '#d4a259' },
      modal: {
        ondismiss: () => {
          if (!settled) {
            settled = true;
            reject(
              new PaymentError(
                'Payment cancelled before completion. No charge was made and Premium remains locked.',
                PAYMENT_ERROR_CODES.CANCELLED,
              ),
            );
          }
        },
      },
      handler: (response: RazorpayHandlerPayload) => {
        if (settled) return;
        if (
          !response?.razorpay_order_id ||
          !response?.razorpay_payment_id ||
          !response?.razorpay_signature
        ) {
          settled = true;
          reject(
            new PaymentError(
              'Incomplete payment confirmation received from Razorpay.',
              PAYMENT_ERROR_CODES.VERIFICATION_FAILED,
            ),
          );
          return;
        }
        settled = true;
        resolve(response);
      },
    });

    instance.on('payment.failed', (failure) => {
      if (settled) return;
      settled = true;
      reject(
        new PaymentError(
          failure?.error?.description ||
            'Payment failed or was declined. Premium remains locked.',
          'PAYMENT_FAILED',
        ),
      );
    });

    instance.open();
  });

  // Step 4: Verify Razorpay HMAC-SHA256 signature & capture status on the server
  const verifyRes = await fetch(`${base}/api/payments/verify`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      razorpay_order_id: payload.razorpay_order_id,
      razorpay_payment_id: payload.razorpay_payment_id,
      razorpay_signature: payload.razorpay_signature,
      sku: order.sku,
      currency,
      levelId: order.levelId,
      tier: order.tier,
    }),
  });

  const verifyJson = (await verifyRes.json().catch(() => ({}))) as RazorpayVerifyResponse;
  if (!verifyRes.ok || !verifyJson.verified || !isVerifiedReceipt(verifyJson.receipt)) {
    throw new PaymentError(
      verifyJson.error ||
        'Server payment verification failed. Premium was not unlocked. Contact support if money was debited.',
      PAYMENT_ERROR_CODES.VERIFICATION_FAILED,
    );
  }

  return verifyJson.receipt!;
}
