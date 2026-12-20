import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react';
import {
  checkPaymentGatewayStatus,
  type CheckoutOrder,
  type CurrencyCode,
  formatPrice,
  type PaymentStatusResult,
  processCheckoutPayment,
  validateCustomerEmail,
} from '../sdk/paymentGateway';
import type { PurchaseReceipt } from '../types/game';

interface PaymentCheckoutModalProps {
  order: CheckoutOrder;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onComplete: (receipt: PurchaseReceipt) => void;
  onClose: () => void;
}

export const PaymentCheckoutModal: React.FC<PaymentCheckoutModalProps> = ({
  order,
  currency,
  onCurrencyChange,
  onComplete,
  onClose,
}) => {
  const [customerEmail, setCustomerEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [gatewayStatus, setGatewayStatus] = useState<PaymentStatusResult | null>(null);
  const [completedReceipt, setCompletedReceipt] = useState<PurchaseReceipt | null>(null);

  const formattedAmount = formatPrice(order.price, currency);

  useEffect(() => {
    let active = true;
    void checkPaymentGatewayStatus().then((status) => {
      if (active) setGatewayStatus(status);
    });
    return () => {
      active = false;
    };
  }, []);

  const handlePaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (processing) return;

    const emailCheck = validateCustomerEmail(customerEmail);
    if (!emailCheck.valid) {
      setError(emailCheck.error ?? 'Enter a valid email address.');
      return;
    }

    setError(null);
    setProcessing(true);
    try {
      // Strictly launches Razorpay Checkout + server-side HMAC-SHA256 verification.
      // Never unlocks Premium without verified server confirmation.
      const receipt = await processCheckoutPayment(order, currency, 'razorpay', customerEmail);
      setCompletedReceipt(receipt);
      onComplete(receipt);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Payment verification could not be completed. Premium remains locked.',
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#03050a]/94 p-3 sm:p-5">
      <div className="flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-[#f3cf85]/55 bg-gradient-to-b from-[#131b2c] via-[#0c121e] to-[#080c14] shadow-[0_0_70px_rgba(0,0,0,0.95)]">
        {/* Header */}
        <div className="relative shrink-0 border-b border-[#d4a259]/25 bg-gradient-to-b from-[#1d273b]/90 to-[#0e1421]/80 px-5 py-4 text-center">
          {!processing && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close payment checkout"
              className="absolute right-3.5 top-3.5 rounded-lg border border-white/10 bg-[#0d1421] p-1.5 text-[#9aa5b8] transition-colors hover:border-[#d4a259]/50 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#e7be72]">
            <Lock className="h-3.5 w-3.5" />
            <span>Razorpay Verified Checkout</span>
          </div>
          <h3 className="mt-1 font-display text-lg font-bold text-[#faf3e6] sm:text-xl">
            {completedReceipt ? 'Payment Verified' : 'Complete Your Purchase'}
          </h3>

          {/* Currency Switcher */}
          {!completedReceipt && (
            <div className="mt-2.5 inline-flex items-center rounded-lg border border-[#d4a259]/35 bg-[#0a101b] p-0.5 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => onCurrencyChange('INR')}
                className={`rounded-md px-3 py-1 transition-colors ${
                  currency === 'INR'
                    ? 'bg-[#d4a259] text-[#090d14]'
                    : 'text-[#aeb9c9] hover:text-white'
                }`}
              >
                ₹ INR
              </button>
              <button
                type="button"
                onClick={() => onCurrencyChange('USD')}
                className={`rounded-md px-3 py-1 transition-colors ${
                  currency === 'USD'
                    ? 'bg-[#d4a259] text-[#090d14]'
                    : 'text-[#aeb9c9] hover:text-white'
                }`}
              >
                $ USD
              </button>
            </div>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="mansion-scroll min-h-0 flex-1 overflow-y-auto px-5 py-5">
          {completedReceipt ? (
            <div className="flex flex-col items-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-emerald-400 bg-emerald-950/70 text-emerald-300 shadow-[0_0_24px_rgba(52,211,153,0.35)]">
                <CheckCircle2 className="h-7 w-7" />
              </div>

              <h4 className="mt-3 font-display text-xl font-bold text-[#f7f0e2]">
                Instructions Unlocked!
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-[#b9c3d1]">
                Your Razorpay payment was cryptographically verified on the server and saved to your
                profile.
              </p>

              <div className="mt-4 w-full space-y-2 rounded-xl border border-emerald-400/30 bg-[#0b1518] p-4 text-left text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#8ea5a0]">Item</span>
                  <span className="font-semibold text-[#eef7f4]">{completedReceipt.title}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#8ea5a0]">Amount Paid</span>
                  <span className="font-mono-tabular font-bold text-[#f3cf85]">
                    {completedReceipt.amountDisplay}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#8ea5a0]">Gateway</span>
                  <span className="uppercase text-[#d6e4e0]">{completedReceipt.method}</span>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2">
                  <span className="text-[#8ea5a0]">Payment ID</span>
                  <span className="font-mono-tabular text-[11px] font-semibold text-emerald-300">
                    {completedReceipt.razorpayPaymentId || completedReceipt.id}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="mt-5 w-full rounded-xl bg-gradient-to-r from-[#c89342] via-[#f2ca78] to-[#c89342] px-5 py-3 text-sm font-bold text-[#090d14] shadow-[0_6px_24px_rgba(212,162,89,0.4)] hover:brightness-110"
              >
                Open Unlocked Instructions
              </button>
            </div>
          ) : (
            <form onSubmit={handlePaySubmit} className="space-y-4">
              {/* Order Summary Box */}
              <div className="rounded-xl border border-[#d4a259]/35 bg-[#0b111d] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#e7be72]">
                      Order Summary
                    </div>
                    <div className="mt-0.5 font-display text-base font-bold text-[#faf3e6]">
                      {order.title}
                    </div>
                    <div className="mt-0.5 text-[11px] leading-relaxed text-[#a8b3c4]">
                      {order.subtitle}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-mono-tabular text-xl font-extrabold text-[#ffe29e]">
                      {formattedAmount}
                    </div>
                    <div className="text-[10px] text-[#9aa5b8]">One-time</div>
                  </div>
                </div>
              </div>

              {/* Accepted Razorpay Methods Display (no raw card/UPI fields handled locally) */}
              <div className="rounded-xl border border-white/10 bg-[#0d1421] p-3.5">
                <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9aa5b8]">
                  Accepted Inside Razorpay Secure Window
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-semibold text-[#e7dcc7]">
                  <div className="flex flex-col items-center gap-1 rounded-lg border border-white/8 bg-[#121b2c] py-2">
                    <Smartphone className="h-4 w-4 text-[#e7be72]" />
                    <span>UPI</span>
                  </div>
                  <div className="flex flex-col items-center gap-1 rounded-lg border border-white/8 bg-[#121b2c] py-2">
                    <CreditCard className="h-4 w-4 text-[#e7be72]" />
                    <span>Cards</span>
                  </div>
                  <div className="flex flex-col items-center gap-1 rounded-lg border border-white/8 bg-[#121b2c] py-2">
                    <Wallet className="h-4 w-4 text-[#e7be72]" />
                    <span>Wallets</span>
                  </div>
                </div>
                <p className="mt-2.5 text-[10px] leading-relaxed text-[#8d9cb2]">
                  Your UPI PIN, card number, and bank details are entered directly inside Razorpay’s
                  encrypted checkout — never stored or accepted inside the game.
                </p>
              </div>

              {/* Optional Receipt Email */}
              <div className="space-y-1.5 rounded-xl border border-white/10 bg-[#0d1421] p-3.5">
                <label
                  htmlFor="checkout-email"
                  className="block text-xs font-semibold text-[#e7dcc7]"
                >
                  Email for Receipt (Optional)
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  autoComplete="email"
                  value={customerEmail}
                  onChange={(e) => {
                    setCustomerEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="player@example.com"
                  className="w-full rounded-lg border border-white/15 bg-[#080d16] px-3 py-2.5 text-xs text-white placeholder-[#68758a] focus:border-[#e7be72] focus:outline-none sm:text-sm"
                />
              </div>

              {/* Gateway Activation Status */}
              {gatewayStatus && !gatewayStatus.configured && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-950/45 px-3 py-2.5 text-[11px] leading-relaxed text-amber-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                  <span>
                    {gatewayStatus.reason ||
                      'Razorpay live payment verification is pending server/KYC activation.'}{' '}
                    Premium cannot be unlocked without a verified Razorpay payment.
                  </span>
                </div>
              )}

              {/* Validation / Payment Error */}
              {error && (
                <div className="rounded-lg border border-rose-500/45 bg-rose-950/55 px-3 py-2 text-xs text-rose-200">
                  {error}
                </div>
              )}

              {/* Pay Button */}
              <button
                type="submit"
                disabled={processing}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#c89342] via-[#f2ca78] to-[#c89342] px-5 py-3.5 text-sm font-bold text-[#090d14] shadow-[0_6px_24px_rgba(212,162,89,0.4)] transition-all hover:brightness-110 disabled:cursor-wait disabled:opacity-70"
              >
                <Lock className="h-4 w-4" />
                {processing
                  ? `Verifying ${formattedAmount}...`
                  : `Pay ${formattedAmount} with Razorpay`}
              </button>

              {/* Transparent Gateway Notice */}
              <div className="flex items-start gap-2 rounded-lg border border-white/8 bg-[#090e18] p-2.5 text-[10px] leading-relaxed text-[#8895aa]">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d4a259]" />
                <span>
                  Server-verified payment only — fake UPI IDs or cancelled checkouts never unlock
                  Premium. Access unlocks immediately after Razorpay signature verification succeeds.
                </span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
