import React from 'react';
import { Compass, Flame, Hand, KeyRound, Move, Play, Shield, X } from 'lucide-react';
import type { PlayStyle } from '../types/game';

interface QuickStartModalProps {
  isTouchDevice: boolean;
  playStyle: PlayStyle;
  onChangePlayStyle: (style: PlayStyle) => void;
  onStart: () => void;
}

export const QuickStartModal: React.FC<QuickStartModalProps> = ({
  isTouchDevice,
  playStyle,
  onChangePlayStyle,
  onStart,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070d]/90 p-3 sm:p-5">
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[#d4a259]/50 bg-gradient-to-b from-[#131c2e] via-[#0c121e] to-[#080c14] shadow-[0_0_60px_rgba(0,0,0,0.92)]">
        {/* Header */}
        <div className="relative shrink-0 border-b border-[#d4a259]/25 bg-[#152035]/90 px-5 py-4 text-center">
          <button
            type="button"
            onClick={onStart}
            aria-label="Close quick guide"
            className="absolute right-3.5 top-3.5 rounded-lg border border-white/10 bg-[#0c1321] p-1.5 text-[#9aa5b8] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#e7be72]">
            Quick How To Play
          </div>
          <h2 className="mt-0.5 font-display text-xl font-bold text-[#faf3e6]">
            Ready in 10 Seconds
          </h2>
        </div>

        {/* Body */}
        <div className="mansion-scroll min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-5">
          {/* 3 Ultra-Clear Steps */}
          <div className="space-y-2.5">
            <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#101827] p-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#241c0f] text-[#f3cf85]">
                <Move className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#f7f0e2]">1. Walk &amp; Look Around</div>
                <p className="mt-0.5 text-[11px] leading-relaxed text-[#b4bfd0]">
                  {isTouchDevice
                    ? 'Use the Left Joystick to walk. Swipe anywhere on the screen to look around.'
                    : 'Use W A S D keys to walk. Click or drag the mouse to look around.'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#101827] p-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#241c0f] text-[#f3cf85]">
                <Hand className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#f7f0e2]">2. Inspect Clues &amp; Pick Up Items</div>
                <p className="mt-0.5 text-[11px] leading-relaxed text-[#b4bfd0]">
                  {isTouchDevice
                    ? 'Walk close to glowing tables, notes, or keys and tap the golden Interact button.'
                    : 'Look at glowing objects, notes, or keys and press E (or click) to collect & read clues.'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#101827] p-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#241c0f] text-[#f3cf85]">
                <KeyRound className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#f7f0e2]">3. Solve Lock &amp; Escape the Room</div>
                <p className="mt-0.5 text-[11px] leading-relaxed text-[#b4bfd0]">
                  Unlock the main puzzle mechanism, then walk straight through the glowing open
                  exit to earn up to ★★★ Stars!
                </p>
              </div>
            </div>
          </div>

          {/* Choose Play Style: New Player vs Veteran */}
          <div className="rounded-xl border border-[#d4a259]/30 bg-[#0b111d] p-3.5">
            <div className="mb-2 flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#e7be72]">
              <Compass className="h-3.5 w-3.5" />
              <span>Choose Your Experience (Change Anytime)</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChangePlayStyle('guided')}
                className={`flex flex-col items-center rounded-xl border p-3 text-center transition-all ${
                  playStyle === 'guided'
                    ? 'border-emerald-400/70 bg-emerald-950/50 text-emerald-200 shadow-[0_0_16px_rgba(52,211,153,0.18)]'
                    : 'border-white/10 bg-[#111928] text-[#aeb9c9] hover:border-white/25'
                }`}
              >
                <Shield className="h-4 w-4" />
                <span className="mt-1 text-xs font-bold">Guided Mode</span>
                <span className="mt-0.5 text-[10px] leading-snug opacity-85">
                  Best for New Players · Live goals &amp; Hints ON
                </span>
              </button>

              <button
                type="button"
                onClick={() => onChangePlayStyle('veteran')}
                className={`flex flex-col items-center rounded-xl border p-3 text-center transition-all ${
                  playStyle === 'veteran'
                    ? 'border-amber-400/80 bg-[#2b1a0c] text-[#ffe099] shadow-[0_0_16px_rgba(245,158,11,0.22)]'
                    : 'border-white/10 bg-[#111928] text-[#aeb9c9] hover:border-white/25'
                }`}
              >
                <Flame className="h-4 w-4" />
                <span className="mt-1 text-xs font-bold">Veteran Mode</span>
                <span className="mt-0.5 text-[10px] leading-snug opacity-85">
                  For Pro Players · No Hints, Speedrun Par &amp; Badges
                </span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onStart}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#c89342] via-[#f2ca78] to-[#c89342] px-5 py-3.5 text-sm font-bold text-[#090d14] shadow-[0_6px_24px_rgba(212,162,89,0.4)] hover:brightness-110"
          >
            <Play className="h-4 w-4 fill-current" />
            Start Exploring
          </button>
        </div>
      </div>
    </div>
  );
};
