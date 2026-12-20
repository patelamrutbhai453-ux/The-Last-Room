import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Compass,
  Crown,
  KeyRound,
  Lock,
  Play,
  Receipt,
  Unlock,
  X,
} from 'lucide-react';
import { LEVEL_INSTRUCTIONS } from '../data/instructions';
import {
  countLevel20PrereqsSolved,
  DIFFICULTY_TIERS,
  isLevel20Unlocked,
  LEVEL_ORDER,
  LEVELS,
  TIER_ORDER,
} from '../data/levels';
import {
  type CheckoutOrder,
  type CurrencyCode,
  formatPrice,
  PRICING,
} from '../sdk/paymentGateway';
import type { DifficultyTier, LevelId, PurchaseReceipt } from '../types/game';

interface InstructionsModalProps {
  initialView?: 'all' | 'premium';
  currentLevelId: LevelId;
  solvedLevels: LevelId[];
  isPremium: boolean;
  unlockedTiers: DifficultyTier[];
  unlockedSolutions: LevelId[];
  purchaseReceipts: PurchaseReceipt[];
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  onRequestCheckout: (order: CheckoutOrder) => void;
  onSelectLevel: (levelId: LevelId) => void;
  onClose: () => void;
}

type FilterView = 'all' | 'premium' | DifficultyTier;

export const InstructionsModal: React.FC<InstructionsModalProps> = ({
  initialView = 'all',
  currentLevelId,
  solvedLevels,
  isPremium,
  unlockedTiers,
  unlockedSolutions,
  purchaseReceipts,
  currency,
  onCurrencyChange,
  onRequestCheckout,
  onSelectLevel,
  onClose,
}) => {
  const [view, setView] = useState<FilterView>(initialView);
  const [selectedPackTier, setSelectedPackTier] = useState<DifficultyTier>('beginner');

  const visibleIds: LevelId[] =
    view === 'all' || view === 'premium'
      ? LEVEL_ORDER
      : DIFFICULTY_TIERS[view].levelIds;

  const singlePrice = formatPrice(PRICING.singleLevel, currency);
  const tierPrice = formatPrice(PRICING.tierBundle, currency);
  const fullPrice = formatPrice(PRICING.fullPremium, currency);
  const fullOriginalPrice = formatPrice(PRICING.fullPremiumOriginal, currency);

  const buildFullPremiumOrder = (): CheckoutOrder => ({
    sku: 'full_premium',
    title: 'All 20 Levels Premium Pass',
    subtitle: 'All 20 level guides, exact puzzle answers & Golden Lantern Boost.',
    price: PRICING.fullPremium,
  });

  const buildTierOrder = (tier: DifficultyTier): CheckoutOrder => {
    const cfg = DIFFICULTY_TIERS[tier];
    return {
      sku: 'tier_bundle',
      title: `${cfg.label} Tier Pack (${cfg.levelIds.length} Levels)`,
      subtitle: `Full guides & exact answers for Levels ${cfg.levelIds[0]}–${cfg.levelIds[cfg.levelIds.length - 1]}.`,
      price: PRICING.tierBundle,
      tier,
    };
  };

  const buildSingleLevelOrder = (id: LevelId): CheckoutOrder => {
    const lvl = LEVELS[id];
    return {
      sku: 'single_level',
      title: `Level ${lvl.id} Guide — ${lvl.title}`,
      subtitle: `Full 3-step guide, artifact spot & exact answer for Level ${lvl.id}.`,
      price: PRICING.singleLevel,
      levelId: id,
    };
  };

  const isLevelPaid = (id: LevelId): boolean => {
    const tier = LEVELS[id].tier;
    return isPremium || unlockedTiers.includes(tier) || unlockedSolutions.includes(id);
  };

  const unlockedCount = LEVEL_ORDER.filter((id) => isLevelPaid(id)).length;
  const activeTierKey: DifficultyTier | null =
    view !== 'all' && view !== 'premium' ? view : null;
  const isActiveTierUnlocked =
    activeTierKey !== null && (isPremium || unlockedTiers.includes(activeTierKey));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070d]/92 p-3 sm:p-5">
      <div className="flex h-[92vh] max-h-[860px] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#d4a259]/45 bg-gradient-to-b from-[#0f1624] via-[#0b101a] to-[#080c14] shadow-[0_0_60px_rgba(0,0,0,0.9)]">
        {/* Clean, Easy-to-Scan Header */}
        <div className="relative shrink-0 border-b border-[#d4a259]/25 bg-[#121a2b]/95 px-4 py-4 text-center sm:px-7">
          {/* Currency Toggle Top-Left */}
          <div className="absolute left-3.5 top-3.5 inline-flex items-center rounded-lg border border-[#d4a259]/35 bg-[#0a101b] p-0.5 text-[10px] font-semibold sm:text-[11px]">
            <button
              type="button"
              onClick={() => onCurrencyChange('INR')}
              className={`rounded px-2 py-0.5 transition-colors ${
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
              className={`rounded px-2 py-0.5 transition-colors ${
                currency === 'USD'
                  ? 'bg-[#d4a259] text-[#090d14]'
                  : 'text-[#aeb9c9] hover:text-white'
              }`}
            >
              $ USD
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close level instructions"
            className="absolute right-3.5 top-3.5 rounded-lg border border-white/10 bg-[#0d1421] p-1.5 text-[#9aa5b8] transition-colors hover:border-[#d4a259]/50 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>

          <h2 className="mt-5 font-display text-lg font-bold tracking-wide text-[#f7f0e2] sm:mt-0 sm:text-2xl">
            {view === 'premium' ? 'Simple Premium Plans' : 'Level Guides (All 20)'}
          </h2>
          <p className="mt-0.5 text-[11px] text-[#aeb9c9]">
            {unlockedCount === 20
              ? 'All 20 level guides are unlocked!'
              : `${unlockedCount}/20 guides unlocked · Paid access only`}
          </p>

          {/* Primary 2-Tab Switcher (Super Simple for New Users) */}
          <div className="mx-auto mt-3 grid max-w-sm grid-cols-2 gap-2 rounded-xl border border-white/10 bg-[#0a101b] p-1">
            <button
              type="button"
              onClick={() => setView('premium')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-all ${
                view === 'premium'
                  ? 'bg-gradient-to-r from-[#c89342] to-[#f2ca78] text-[#090d14] shadow'
                  : 'text-[#f3cf85] hover:bg-white/5'
              }`}
            >
              <Crown className="h-3.5 w-3.5" />
              {isPremium ? 'Premium (Active)' : 'Premium Plans'}
            </button>
            <button
              type="button"
              onClick={() => setView('all')}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition-all ${
                view !== 'premium'
                  ? 'bg-[#1d2940] text-[#f7f0e2] shadow'
                  : 'text-[#aeb9c9] hover:bg-white/5 hover:text-white'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              Browse 20 Levels
            </button>
          </div>

          {/* Tier Filter Pills ONLY when browsing levels */}
          {view !== 'premium' && (
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => setView('all')}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  view === 'all'
                    ? 'border-[#e7be72] bg-[#2a1f0e] text-[#f7dca0]'
                    : 'border-white/10 bg-[#0e1523] text-[#aeb9c9] hover:border-[#d4a259]/45'
                }`}
              >
                All 20
              </button>
              {TIER_ORDER.map((tk) => {
                const t = DIFFICULTY_TIERS[tk];
                const isSelected = view === tk;
                return (
                  <button
                    key={tk}
                    type="button"
                    onClick={() => setView(tk)}
                    className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      isSelected
                        ? `${t.borderClass} ${t.badgeBgClass} ${t.textClass}`
                        : 'border-white/10 bg-[#0e1523] text-[#aeb9c9] hover:border-[#d4a259]/45'
                    }`}
                  >
                    {t.label} ({t.levelIds.length})
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="mansion-scroll min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-7">
          {view === 'premium' ? (
            /* ULTRA-SIMPLE 3-STEP & 3-PLAN PREMIUM VIEW */
            <div className="mx-auto flex w-full max-w-lg flex-col gap-4">
              {/* Simple 3-Step How It Works Strip */}
              <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-[#0e1524] p-3 text-center">
                <div>
                  <div className="mx-auto flex h-6 w-6 items-center justify-center rounded-full bg-[#2a1f0e] font-mono-tabular text-[11px] font-bold text-[#f3cf85]">
                    1
                  </div>
                  <div className="mt-1 text-[11px] font-semibold text-[#f3ebd8]">Pick a Plan</div>
                  <div className="text-[10px] text-[#8f9db3]">1 Room, 1 Tier, or All</div>
                </div>
                <div>
                  <div className="mx-auto flex h-6 w-6 items-center justify-center rounded-full bg-[#2a1f0e] font-mono-tabular text-[11px] font-bold text-[#f3cf85]">
                    2
                  </div>
                  <div className="mt-1 text-[11px] font-semibold text-[#f3ebd8]">Pay Once</div>
                  <div className="text-[10px] text-[#8f9db3]">UPI · Card · Wallet</div>
                </div>
                <div>
                  <div className="mx-auto flex h-6 w-6 items-center justify-center rounded-full bg-[#2a1f0e] font-mono-tabular text-[11px] font-bold text-[#f3cf85]">
                    3
                  </div>
                  <div className="mt-1 text-[11px] font-semibold text-[#f3ebd8]">Unlock Forever</div>
                  <div className="text-[10px] text-[#8f9db3]">Instant guide access</div>
                </div>
              </div>

              {/* HERO PLAN: ALL 20 LEVELS (MOST POPULAR) */}
              <div className="rounded-2xl border-2 border-[#f3cf85]/70 bg-gradient-to-b from-[#281d0c] via-[#15141c] to-[#0c111b] p-5 shadow-[0_12px_36px_rgba(0,0,0,0.6)]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="inline-flex items-center gap-1 rounded bg-[#f3cf85]/18 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#ffe29e]">
                      <Crown className="h-3 w-3" />
                      Best Value · Save 65%
                    </div>
                    <h3 className="mt-1.5 font-display text-xl font-bold text-[#faf3e6]">
                      All 20 Levels Pass
                    </h3>
                  </div>
                  <div className="text-right">
                    <div className="font-mono-tabular text-2xl font-extrabold text-[#ffe29e]">
                      {fullPrice}
                    </div>
                    <div className="font-mono-tabular text-xs text-[#8a94a6] line-through">
                      {fullOriginalPrice}
                    </div>
                  </div>
                </div>

                {/* 3 Plain-English Bullet Points */}
                <ul className="mt-4 space-y-2 text-xs text-[#e2d8c5]">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>Step-by-step instructions &amp; exact answers for all 20 levels</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>One-tap Answer Reveal button inside every puzzle lock</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>Brighter Golden Lantern light inside dark 3D rooms</span>
                  </li>
                </ul>

                <div className="mt-5">
                  {isPremium ? (
                    <div className="flex flex-col items-center gap-2.5 sm:flex-row sm:justify-between">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                        <CheckCircle2 className="h-4 w-4" />
                        Owned — All 20 Guides Unlocked
                      </span>
                      <button
                        type="button"
                        onClick={() => setView('all')}
                        className="w-full rounded-xl bg-[#d4a259] px-5 py-2.5 text-xs font-bold text-[#090d14] hover:bg-[#e5b86e] sm:w-auto"
                      >
                        Open All 20 Guides
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onRequestCheckout(buildFullPremiumOrder())}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#c89342] via-[#f2ca78] to-[#c89342] px-5 py-3.5 text-sm font-bold text-[#090d14] shadow-[0_6px_24px_rgba(212,162,89,0.4)] hover:brightness-110"
                    >
                      <Crown className="h-4 w-4" />
                      Unlock All 20 Levels · {fullPrice}
                    </button>
                  )}
                </div>
              </div>

              {/* TWO SIMPLE SMALLER OPTIONS (Only shown if not already Full Premium) */}
              {!isPremium && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {/* Option A: Single Level */}
                  <div className="flex flex-col justify-between rounded-xl border border-white/12 bg-[#101827] p-4">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-display text-sm font-bold text-[#f7f0e2]">
                          1 Level Only
                        </span>
                        <span className="font-mono-tabular text-lg font-bold text-[#f3cf85]">
                          {singlePrice}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#a8b3c4]">
                        Stuck in just one room? Buy the guide &amp; answer for that single level.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setView('all')}
                      className="mt-4 w-full rounded-lg border border-[#d4a259]/50 bg-[#1a2438] py-2.5 text-xs font-bold text-[#f3cf85] hover:bg-[#24324d]"
                    >
                      Pick Any Level ({singlePrice})
                    </button>
                  </div>

                  {/* Option B: 1 Difficulty Tier Pack */}
                  <div className="flex flex-col justify-between rounded-xl border border-white/12 bg-[#101827] p-4">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-display text-sm font-bold text-[#f7f0e2]">
                          1 Tier Pack
                        </span>
                        <span className="font-mono-tabular text-lg font-bold text-[#f3cf85]">
                          {tierPrice}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#a8b3c4]">
                        Unlock every level inside one difficulty tier:
                      </p>
                      <select
                        aria-label="Choose difficulty tier pack"
                        value={selectedPackTier}
                        onChange={(e) => setSelectedPackTier(e.target.value as DifficultyTier)}
                        className="mt-2.5 w-full rounded-lg border border-white/15 bg-[#090e18] px-3 py-2 text-xs font-semibold text-[#f3ebd8] focus:border-[#e7be72] focus:outline-none"
                      >
                        {TIER_ORDER.map((tk) => {
                          const cfg = DIFFICULTY_TIERS[tk];
                          const owned = unlockedTiers.includes(tk);
                          return (
                            <option key={tk} value={tk}>
                              {cfg.label} ({cfg.levelIds.length} Levels)
                              {owned ? ' — Already Owned' : ''}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                    <button
                      type="button"
                      disabled={unlockedTiers.includes(selectedPackTier)}
                      onClick={() => onRequestCheckout(buildTierOrder(selectedPackTier))}
                      className="mt-3 w-full rounded-lg border border-[#d4a259]/50 bg-[#1a2438] py-2.5 text-xs font-bold text-[#f3cf85] hover:bg-[#24324d] disabled:cursor-default disabled:border-emerald-400/40 disabled:bg-emerald-950/50 disabled:text-emerald-300"
                    >
                      {unlockedTiers.includes(selectedPackTier)
                        ? `✓ ${DIFFICULTY_TIERS[selectedPackTier].label} Owned`
                        : `Buy ${DIFFICULTY_TIERS[selectedPackTier].label} Pack · ${tierPrice}`}
                    </button>
                  </div>
                </div>
              )}

              {/* Receipts History (Shown only after a purchase) */}
              {purchaseReceipts.length > 0 && (
                <div className="rounded-xl border border-white/10 bg-[#0d1421] p-4">
                  <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#e7be72]">
                    <Receipt className="h-3.5 w-3.5" />
                    <span>Your Purchase Receipts ({purchaseReceipts.length})</span>
                  </div>
                  <div className="mt-2.5 space-y-2">
                    {purchaseReceipts.map((r) => (
                      <div
                        key={r.id}
                        className="flex items-center justify-between gap-2 rounded-lg bg-[#090e18] px-3 py-2 text-[11px]"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-semibold text-[#eef3fb]">{r.title}</div>
                          <div className="font-mono-tabular text-[10px] text-[#8492a8]">
                            {r.id} · {r.method.toUpperCase()}
                          </div>
                        </div>
                        <span className="shrink-0 font-mono-tabular font-bold text-emerald-300">
                          {r.amountDisplay}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* LEVEL BROWSER WITH CENTERED VERTICAL GOLDEN SPINE */
            <div className="mx-auto flex w-full max-w-lg flex-col items-center">
              {/* Compact Tier Pack Offer when viewing a specific locked tier */}
              {activeTierKey && !isActiveTierUnlocked && (
                <div className="mb-4 flex w-full items-center justify-between gap-3 rounded-xl border border-[#e7be72]/45 bg-[#1b160d] px-4 py-3">
                  <div className="text-xs">
                    <div className="font-display font-bold text-[#f7e2b2]">
                      {DIFFICULTY_TIERS[activeTierKey].label} Pack (
                      {DIFFICULTY_TIERS[activeTierKey].levelIds.length} Levels)
                    </div>
                    <div className="text-[11px] text-[#b8b0a0]">Unlock this whole tier together</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRequestCheckout(buildTierOrder(activeTierKey))}
                    className="shrink-0 rounded-lg bg-[#e5b86e] px-3.5 py-2 text-xs font-bold text-[#090d14] hover:bg-[#f2ca78]"
                  >
                    Buy · {tierPrice}
                  </button>
                </div>
              )}

              {/* Centered Vertical Golden Spine */}
              <div className="relative flex w-full flex-col items-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-6 left-1/2 top-4 w-[2px] -translate-x-1/2 bg-gradient-to-b from-[#d4a259]/15 via-[#d4a259]/55 to-[#d4a259]/15"
                />

                {visibleIds.map((id, idx) => {
                  const lvl = LEVELS[id];
                  const tierCfg = DIFFICULTY_TIERS[lvl.tier];
                  const instr = LEVEL_INSTRUCTIONS[id];
                  const isSolved = solvedLevels.includes(id);
                  const isCurrent = id === currentLevelId;
                  const unlocked = isLevelPaid(id);
                  const isPlayLocked = id === 20 && !isLevel20Unlocked(solvedLevels);
                  const prereqSolved = isPlayLocked ? countLevel20PrereqsSolved(solvedLevels) : 19;

                  return (
                    <div
                      key={id}
                      className="relative z-10 flex w-full shrink-0 flex-col items-center pb-5 last:pb-2"
                    >
                      {/* Centered Node */}
                      <div
                        className={`mb-2 flex h-9 w-9 items-center justify-center rounded-full border-2 font-display text-xs font-bold shadow-md ${
                          unlocked
                            ? 'border-emerald-400 bg-[#0d221c] text-emerald-300'
                            : isCurrent
                              ? 'border-[#f3cf85] bg-[#2a1f0e] text-[#f7dca0]'
                              : `${tierCfg.borderClass} bg-[#111927] ${tierCfg.textClass}`
                        }`}
                      >
                        {unlocked ? <Unlock className="h-4 w-4" /> : <Lock className="h-3.5 w-3.5" />}
                      </div>

                      {/* Centered Level Card */}
                      <div
                        className={`w-full overflow-hidden rounded-2xl border bg-gradient-to-b from-[#131c2c] via-[#0f1623] to-[#0a0f18] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.5)] sm:p-5 ${
                          unlocked
                            ? 'border-emerald-400/45'
                            : isCurrent
                              ? 'border-[#e7be72] ring-1 ring-[#d4a259]/40'
                              : 'border-[#d4a259]/28'
                        }`}
                      >
                        <div className="text-center">
                          <span
                            className={`inline-block rounded border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] ${tierCfg.badgeBgClass} ${tierCfg.borderClass} ${tierCfg.textClass}`}
                          >
                            {tierCfg.label} · Level {lvl.id}
                          </span>
                          <h3 className="mt-1.5 font-display text-lg font-bold text-[#faf3e6]">
                            {lvl.title}
                          </h3>
                        </div>

                        {unlocked ? (
                          /* UNLOCKED FULL GUIDE */
                          <>
                            <div className="mt-3 flex items-center gap-2 rounded-lg border border-white/8 bg-[#0a101a] px-3 py-2 text-xs text-[#cfd8e6]">
                              <KeyRound className="h-4 w-4 shrink-0 text-[#d4a259]" />
                              <span>
                                <strong className="text-[#f3ebd8]">Item to Find:</strong>{' '}
                                {instr.requiredArtifact}
                              </span>
                            </div>

                            <div className="mt-3 space-y-2 text-left">
                              {instr.freeSteps.map((step, sIdx) => (
                                <div
                                  key={sIdx}
                                  className="flex items-start gap-2.5 rounded-lg bg-[#111929]/85 px-3 py-2 text-xs leading-relaxed text-[#d3dbe7]"
                                >
                                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#d4a259]/45 bg-[#1b2436] font-mono-tabular text-[10px] font-bold text-[#f3cf85]">
                                    {sIdx + 1}
                                  </span>
                                  <span>{step}</span>
                                </div>
                              ))}
                            </div>

                            <div className="mt-3 rounded-xl border border-[#f3cf85]/45 bg-[#1f170b] p-3 text-left">
                              <div className="text-[10px] font-bold uppercase tracking-wider text-[#f3cf85]">
                                Exact Answer
                              </div>
                              <div className="mt-1 font-mono-tabular text-xs font-bold text-[#ffe29e]">
                                {instr.premiumSolution}
                              </div>
                              <p className="mt-1.5 text-[11px] text-[#cfc7b8]">
                                <strong className="text-[#e7be72]">Tip:</strong>{' '}
                                {instr.premiumShortcutTip}
                              </p>
                            </div>
                          </>
                        ) : (
                          /* SIMPLE LOCKED BOX — ZERO FREE LEAKS */
                          <div className="mt-3 rounded-xl border border-[#d4a259]/30 bg-[#0b101b] p-4 text-center">
                            <p className="text-xs text-[#b5c0d1]">
                              Unlock full 3-step guide &amp; exact answer for Level {lvl.id}:
                            </p>
                            <div className="mt-3 grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => onRequestCheckout(buildSingleLevelOrder(id))}
                                className="rounded-lg border border-[#e7be72]/60 bg-[#221b0f] px-3 py-2.5 text-xs font-bold text-[#ffe29e] hover:bg-[#332713]"
                              >
                                This Level · {singlePrice}
                              </button>
                              <button
                                type="button"
                                onClick={() => onRequestCheckout(buildFullPremiumOrder())}
                                className="flex items-center justify-center gap-1 rounded-lg bg-gradient-to-r from-[#c89342] to-[#f2ca78] px-3 py-2.5 text-xs font-bold text-[#090d14] hover:brightness-110"
                              >
                                <Crown className="h-3.5 w-3.5" />
                                All 20 · {fullPrice}
                              </button>
                            </div>
                          </div>
                        )}

                        <div className="mt-3 flex justify-center">
                          <button
                            type="button"
                            disabled={isPlayLocked}
                            onClick={() => {
                              if (!isPlayLocked) onSelectLevel(id);
                            }}
                            className={`flex w-full max-w-xs items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold ${
                              isPlayLocked
                                ? 'cursor-not-allowed border border-slate-600/50 bg-[#141925] text-slate-400'
                                : 'border border-[#d4a259]/45 bg-[#182336] text-[#f5d593] hover:bg-[#d4a259] hover:text-[#090d14]'
                            }`}
                          >
                            {isPlayLocked ? (
                              <>
                                <Lock className="h-3.5 w-3.5" />
                                Locked · Clear Levels 1–19 ({prereqSolved}/19)
                              </>
                            ) : (
                              <>
                                <Play className="h-3.5 w-3.5 fill-current" />
                                {isCurrent
                                  ? `Resume Level ${lvl.id}`
                                  : isSolved
                                    ? `Replay Level ${lvl.id}`
                                    : `Play Level ${lvl.id}`}
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {idx < visibleIds.length - 1 && (
                        <div
                          aria-hidden="true"
                          className="mt-3 h-2 w-2 rotate-45 border border-[#d4a259]/70 bg-[#0c111b]"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
