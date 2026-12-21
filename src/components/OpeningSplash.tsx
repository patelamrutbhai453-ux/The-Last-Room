import React, { useCallback, useEffect, useRef, useState } from 'react';
import { KeyRound } from 'lucide-react';

interface OpeningSplashProps {
  onFinish: () => void;
  onUserInteract?: () => void;
}

const AUTO_HOLD_MS = 2750;
const REDUCED_HOLD_MS = 750;
const EXIT_DURATION_MS = 650;

export const OpeningSplash: React.FC<OpeningSplashProps> = ({
  onFinish,
  onUserInteract,
}) => {
  const [exiting, setExiting] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const exitedRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);

  const triggerExit = useCallback(
    (fromUser = false) => {
      if (exitedRef.current) return;
      exitedRef.current = true;
      if (fromUser) {
        onUserInteract?.();
      }
      setExiting(true);
      exitTimerRef.current = window.setTimeout(() => {
        onFinish();
      }, EXIT_DURATION_MS);
    },
    [onFinish, onUserInteract],
  );

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const holdMs = prefersReduced ? REDUCED_HOLD_MS : AUTO_HOLD_MS;

    const holdTimer = window.setTimeout(() => {
      triggerExit(false);
    }, holdMs);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        triggerExit(true);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);

    return () => {
      window.clearTimeout(holdTimer);
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [triggerExit]);

  return (
    <div
      role="dialog"
      aria-label="THE LAST ROOM Opening Sequence"
      onClick={() => triggerExit(true)}
      className={`fixed inset-0 z-[80] flex cursor-pointer flex-col items-center justify-center overflow-hidden bg-[#05080f] transition-[opacity,transform] duration-[650ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
        exiting ? 'pointer-events-none scale-[1.035] opacity-0' : 'scale-100 opacity-100'
      }`}
    >
      {/* Warm golden ambient vignette emanating from the doorway center */}
      <div
        aria-hidden="true"
        className="tlr-intro-aura pointer-events-none absolute h-[72vmin] w-[72vmin] max-h-[620px] max-w-[620px] rounded-full bg-[radial-gradient(circle,rgba(231,190,114,0.22)_0%,rgba(212,162,89,0.08)_38%,rgba(5,8,15,0)_72%)]"
      />

      {/* Centered Emblem + Wordmark Lockup */}
      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        {/* Official Game Logo inside rotating hairline brass dial */}
        <div className="relative flex h-44 w-44 items-center justify-center sm:h-52 sm:w-52">
          <svg
            aria-hidden="true"
            viewBox="0 0 220 220"
            className="tlr-intro-ring pointer-events-none absolute inset-0 h-full w-full text-[#d4a259]"
          >
            <g className="tlr-intro-ring-spin origin-[110px_110px]">
              <circle
                cx="110"
                cy="110"
                r="104"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.32"
                strokeWidth="1"
              />
              <circle
                cx="110"
                cy="110"
                r="96"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.45"
                strokeWidth="0.75"
                strokeDasharray="6 10"
              />
              <circle cx="110" cy="6" r="2.2" fill="currentColor" fillOpacity="0.75" />
              <circle cx="110" cy="214" r="2.2" fill="currentColor" fillOpacity="0.75" />
              <circle cx="6" cy="110" r="1.8" fill="currentColor" fillOpacity="0.6" />
              <circle cx="214" cy="110" r="1.8" fill="currentColor" fillOpacity="0.6" />
            </g>
          </svg>

          <div className="tlr-intro-emblem relative flex h-36 w-36 items-center justify-center sm:h-44 sm:w-44">
            <div className="tlr-intro-emblem-idle relative flex h-full w-full items-center justify-center">
              {!logoFailed ? (
                <img
                  src="./assets/aistudio/the_last_room_logo.png"
                  alt="THE LAST ROOM emblem"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  onError={() => setLogoFailed(true)}
                  className="h-full w-full object-contain drop-shadow-[0_10px_30px_rgba(231,190,114,0.3)]"
                />
              ) : (
                <div className="flex h-28 w-28 items-center justify-center rounded-full border border-[#d4a259]/55 bg-[#0e1522] shadow-[0_0_40px_rgba(212,162,89,0.28)]">
                  <KeyRound className="h-12 w-12 text-[#f3cf85]" />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Expanding brass hairline divider */}
        <div
          aria-hidden="true"
          className="tlr-intro-divider mt-5 h-px w-48 bg-gradient-to-r from-transparent via-[#e7be72]/80 to-transparent sm:w-64"
        />

        {/* Wordmark with one-time subtle light sweep */}
        <div className="tlr-intro-title relative mt-4 overflow-hidden px-2 py-1">
          <h1
            className="font-display text-3xl font-bold tracking-[0.16em] text-[#faf3e6] drop-shadow-[0_4px_18px_rgba(0,0,0,0.9)] sm:text-5xl"
            style={{ textWrap: 'balance' }}
          >
            THE LAST ROOM
          </h1>
          <span
            aria-hidden="true"
            className="tlr-intro-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#ffe8b0]/35 to-transparent"
          />
        </div>

        {/* Quiet unboxed metadata tagline */}
        <p className="tlr-intro-subtitle mt-2 flex items-center justify-center gap-2 text-xs tracking-[0.14em] text-[#b9c3d1] sm:text-sm">
          <span>Before Midnight Strikes</span>
          <span aria-hidden="true" className="text-[#d4a259]/70">
            ·
          </span>
          <span className="text-[#e7be72]">20 Chambers</span>
        </p>

        {/* Minimal golden loading filament */}
        <div
          aria-hidden="true"
          className="mt-7 h-[2px] w-44 overflow-hidden rounded-full bg-white/10 sm:w-56"
        >
          <div className="tlr-intro-bar h-full w-full bg-gradient-to-r from-[#b88235] via-[#f4d182] to-[#b88235]" />
        </div>
      </div>

      {/* Subtle Skip affordance (accessible touch target >= 40px) */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          triggerExit(true);
        }}
        className="absolute bottom-6 right-5 flex min-h-[44px] items-center justify-center px-4 text-xs font-medium tracking-[0.12em] text-[#9aa5b8] transition-colors hover:text-[#f5efe2] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#e7be72] sm:bottom-8 sm:right-8"
      >
        Skip
      </button>
    </div>
  );
};
