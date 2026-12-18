import React, { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  Wallet,
  X,
} from 'lucide-react';
import {
  type CheckoutOrder,
  type CurrencyCode,
  formatPrice,
  type PaymentMethod,
  processCheckoutPayment,
  validatePaymentInput,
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
  const [method, setMethod] = useState<PaymentMethod>('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [walletPhone, setWalletPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [completedReceipt, setCompletedReceipt] = useState<PurchaseReceipt | null>(null);

  const formattedAmount = formatPrice(order.price, currency);

  const handleCardNumberChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    const grouped = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(grouped);
    if (error) setError(null);
  };

  const handleExpiryChange = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    const formatted = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    setCardExpiry(formatted);
    if (error) setError(null);
  };

  const handlePaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (processing) return;

    const validation = validatePaymentInput(method, {
      upiId,
      cardNumber,
      cardExpiry,
      cardCvv,
      walletPhone,
    });

    if (!validation.valid) {
      setError(validation.error ?? 'Please enter valid payment details.');
      return;
    }

    setError(null);
    setProcessing(true);
    try {
      const receipt = await processCheckoutPayment(order, currency, method);
      setCompletedReceipt(receipt);
      onComplete(receipt);
    } catch {
      setError('Payment could not be completed. Please try again.');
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
            <span>Secure Paid Checkout</span>
          </div>
          <h3 className="mt-1 font-display text-lg font-bold text-[#faf3e6] sm:text-xl">
            {completedReceipt ? 'Payment Successful' : 'Complete Your Purchase'}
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
                Your purchase is confirmed and saved permanently to your profile.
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
                  <span className="text-[#8ea5a0]">Method</span>
                  <span className="uppercase text-[#d6e4e0]">{completedReceipt.method}</span>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2">
                  <span className="text-[#8ea5a0]">Receipt ID</span>
                  <span className="font-mono-tabular text-[11px] font-semibold text-emerald-300">
                    {completedReceipt.id}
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

              {/* Payment Method Tabs */}
              <div>
                <div className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9aa5b8]">
                  Select Payment Method
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'upi' as PaymentMethod, label: 'UPI', icon: Smartphone },
                    { id: 'card' as PaymentMethod, label: 'Card', icon: CreditCard },
                    { id: 'wallet' as PaymentMethod, label: 'Wallet', icon: Wallet },
                  ].map((item) => {
                    const Icon = item.icon;
                    const active = method === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setMethod(item.id);
                          setError(null);
                        }}
                        className={`flex flex-col items-center justify-center gap-1 rounded-xl border py-2.5 text-xs font-semibold transition-all ${
                          active
                            ? 'border-[#f3cf85] bg-[#2a1f0e] text-[#ffe29e] shadow-[0_0_14px_rgba(243,207,133,0.22)]'
                            : 'border-white/12 bg-[#101725] text-[#aeb9c9] hover:border-[#d4a259]/45'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Method Form Fields */}
              {method === 'upi' && (
                <div className="space-y-2 rounded-xl border border-white/10 bg-[#0d1421] p-3.5">
                  <label
                    htmlFor="checkout-upi"
                    className="block text-xs font-semibold text-[#e7dcc7]"
                  >
                    UPI ID (GPay · PhonePe · Paytm · BHIM)
                  </label>
                  <input
                    id="checkout-upi"
                    type="text"
                    autoComplete="off"
                    value={upiId}
                    onChange={(e) => {
                      setUpiId(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="yourname@okaxis or mobile@ybl"
                    className="w-full rounded-lg border border-white/15 bg-[#080d16] px-3 py-2.5 text-xs text-white placeholder-[#68758a] focus:border-[#e7be72] focus:outline-none sm:text-sm"
                  />
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {['@okaxis', '@ybl', '@paytm', '@ibl'].map((suffix) => (
                      <button
                        key={suffix}
                        type="button"
                        onClick={() => {
                          const base = upiId.split('@')[0] || 'player';
                          setUpiId(`${base}${suffix}`);
                          if (error) setError(null);
                        }}
                        className="rounded border border-white/10 bg-[#141d2f] px-2 py-0.5 text-[10px] font-medium text-[#b9c3d1] hover:border-[#d4a259]/50 hover:text-[#f3cf85]"
                      >
                        {suffix}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {method === 'card' && (
                <div className="space-y-3 rounded-xl border border-white/10 bg-[#0d1421] p-3.5">
                  <div>
                    <label
                      htmlFor="checkout-card-num"
                      className="block text-xs font-semibold text-[#e7dcc7]"
                    >
                      Debit / Credit Card Number
                    </label>
                    <input
                      id="checkout-card-num"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      value={cardNumber}
                      onChange={(e) => handleCardNumberChange(e.target.value)}
                      placeholder="4242 4242 4242 4242"
                      className="mt-1 w-full rounded-lg border border-white/15 bg-[#080d16] px-3 py-2.5 font-mono-tabular text-xs text-white placeholder-[#68758a] focus:border-[#e7be72] focus:outline-none sm:text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="checkout-card-exp"
                        className="block text-xs font-semibold text-[#e7dcc7]"
                      >
                        Expiry (MM/YY)
                      </label>
                      <input
                        id="checkout-card-exp"
                        type="text"
                        inputMode="numeric"
                        autoComplete="off"
                        value={cardExpiry}
                        onChange={(e) => handleExpiryChange(e.target.value)}
                        placeholder="08/29"
                        className="mt-1 w-full rounded-lg border border-white/15 bg-[#080d16] px-3 py-2.5 font-mono-tabular text-xs text-white placeholder-[#68758a] focus:border-[#e7be72] focus:outline-none sm:text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="checkout-card-cvv"
                        className="block text-xs font-semibold text-[#e7dcc7]"
                      >
                        CVV
                      </label>
                      <input
                        id="checkout-card-cvv"
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        autoComplete="off"
                        value={cardCvv}
                        onChange={(e) => {
                          setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4));
                          if (error) setError(null);
                        }}
                        placeholder="123"
                        className="mt-1 w-full rounded-lg border border-white/15 bg-[#080d16] px-3 py-2.5 font-mono-tabular text-xs text-white placeholder-[#68758a] focus:border-[#e7be72] focus:outline-none sm:text-sm"
                      />
                    </div>
                  </div>
                </div>
              )}

              {method === 'wallet' && (
                <div className="space-y-2 rounded-xl border border-white/10 bg-[#0d1421] p-3.5">
                  <label
                    htmlFor="checkout-wallet"
                    className="block text-xs font-semibold text-[#e7dcc7]"
                  >
                    Mobile Number (Paytm · PhonePe · Amazon Pay Wallet)
                  </label>
                  <input
                    id="checkout-wallet"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="off"
                    value={walletPhone}
                    onChange={(e) => {
                      setWalletPhone(e.target.value.replace(/\D/g, '').slice(0, 12));
                      if (error) setError(null);
                    }}
                    placeholder="9876543210"
                    className="w-full rounded-lg border border-white/15 bg-[#080d16] px-3 py-2.5 font-mono-tabular text-xs text-white placeholder-[#68758a] focus:border-[#e7be72] focus:outline-none sm:text-sm"
                  />
                </div>
              )}

              {/* Validation Error */}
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
                {processing ? `Processing ${formattedAmount}...` : `Pay ${formattedAmount} Now`}
              </button>

              {/* Transparent Gateway Notice */}
              <div className="flex items-start gap-2 rounded-lg border border-white/8 bg-[#090e18] p-2.5 text-[10px] leading-relaxed text-[#8895aa]">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d4a259]" />
                <span>
                  Paid access only — no instructions are unlocked without checkout verification.
                  Checkout adapter is ready for live Razorpay / Stripe merchant verification keys.
                </span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
