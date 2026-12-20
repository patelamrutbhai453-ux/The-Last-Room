import React from 'react';
import {
  Backpack,
  BookOpen,
  Compass,
  DoorOpen,
  Flame,
  HelpCircle,
  Image as ImageIcon,
  Navigation,
  Pause,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DIFFICULTY_TIERS } from '../data/levels';
import type {
  CompassGuide,
  InteractableTarget,
  LevelConfig,
  PlayStyle,
  SubtitleLine,
} from '../types/game';
import { formatRunTime, getParTimeSeconds } from '../utils/mastery';
import { MobileControls } from './MobileControls';

interface GameHUDProps {
  level: LevelConfig;
  levelRunSeconds: number;
  playStyle: PlayStyle;
  compassGuide: CompassGuide | null;
  target: InteractableTarget | null;
  activeSubtitle: SubtitleLine | null;
  toastMessage: string | null;
  inventoryCount: number;
  clueCount: number;
  showTouchControls: boolean;
  isDoorOpen: boolean;
  pointerLocked: boolean;
  isMuted: boolean;
  onToggleMute: () => void;
  onMobileMove: (x: number, y: number) => void;
  onInteract: () => void;
  onOpenInventory: () => void;
  onOpenClues: () => void;
  onRequestHint: () => void;
  onOpenQuickStart: () => void;
  onOpenReference: () => void;
  onPause: () => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  level,
  levelRunSeconds,
  playStyle,
  compassGuide,
  target,
  activeSubtitle,
  toastMessage,
  inventoryCount,
  clueCount,
  showTouchControls,
  isDoorOpen,
  pointerLocked,
  isMuted,
  onToggleMute,
  onMobileMove,
  onInteract,
  onOpenInventory,
  onOpenClues,
  onRequestHint,
  onOpenQuickStart,
  onOpenReference,
  onPause,
}) => {
  const isVeteran = playStyle === 'veteran';
  const parSeconds = getParTimeSeconds(level.tier);
  const underPar = levelRunSeconds <= parSeconds;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 flex flex-col justify-between">
      {/* Top Bar + Mobile-Visible Guided Objective Strip */}
      <div className="flex flex-col gap-2 px-3 pt-2.5 sm:px-5 sm:pt-4">
        <header className="flex items-start justify-between gap-2">
          <div className="min-w-0 max-w-[48vw] rounded-lg border border-white/10 bg-[#090d14]/86 px-3 py-2 sm:max-w-[310px] lg:max-w-[360px]">
            <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-[#d4a259] sm:text-[11px]">
              <span
                className={`whitespace-nowrap font-semibold ${DIFFICULTY_TIERS[level.tier].textClass}`}
              >
                {DIFFICULTY_TIERS[level.tier].label}
              </span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap">Lv {level.id}</span>
              <span aria-hidden="true">·</span>
              <span
                className={`inline-flex items-center gap-1 whitespace-nowrap font-mono-tabular ${
                  isVeteran
                    ? underPar
                      ? 'font-bold text-amber-300'
                      : 'animate-pulse font-semibold text-rose-300'
                    : 'text-[#c8d0dc]'
                }`}
              >
                <Timer className="h-3 w-3" />
                {formatRunTime(levelRunSeconds)}
                {isVeteran && (
                  <span className="text-[9px] text-[#9aa5b8]">/ {formatRunTime(parSeconds)}</span>
                )}
              </span>
            </div>
            <h1 className="truncate font-display text-xs font-semibold text-[#f3ebd8] sm:text-sm lg:text-base">
              {level.title}
            </h1>
          </div>

          <div className="pointer-events-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            {isVeteran ? (
              <div
                title="Veteran Mode Active: No Hints, Pure Deduction & Speedrun Challenge"
                className="flex h-9 items-center gap-1 rounded-lg border border-amber-400/50 bg-[#29190b]/92 px-2.5 text-[11px] font-bold text-[#ffd98a] sm:h-10"
              >
                <Flame className="h-3.5 w-3.5 text-amber-400" />
                <span className="hidden sm:inline">Veteran</span>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onRequestHint}
                  title="Get Radio Hint"
                  className="flex h-9 items-center gap-1.5 rounded-lg border border-white/12 bg-[#090d14]/88 px-2.5 text-xs font-medium text-[#e6e1d6] transition-colors hover:border-[#d4a259]/50 hover:text-[#f3cf85] sm:h-10 sm:px-3"
                >
                  <HelpCircle className="h-4 w-4 shrink-0 text-[#d4a259]" />
                  <span className="hidden whitespace-nowrap lg:inline">Hint</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenQuickStart}
                  title="How to Play"
                  className="hidden h-10 items-center gap-1.5 rounded-lg border border-white/12 bg-[#090d14]/88 px-2.5 text-xs font-medium text-[#e6e1d6] transition-colors hover:border-[#d4a259]/50 hover:text-[#f3cf85] sm:flex"
                >
                  <Compass className="h-4 w-4 shrink-0 text-[#d4a259]" />
                  <span className="hidden whitespace-nowrap xl:inline">Controls</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onOpenInventory}
              title="Inventory"
              className="flex h-9 items-center gap-1.5 rounded-lg border border-white/12 bg-[#090d14]/88 px-2.5 text-xs font-medium text-[#e6e1d6] transition-colors hover:border-[#d4a259]/50 hover:text-[#f3cf85] sm:h-10 sm:px-3"
            >
              <Backpack className="h-4 w-4 shrink-0 text-[#d4a259]" />
              <span className="hidden whitespace-nowrap lg:inline">Items</span>
              <span className="font-mono-tabular text-[#9aa5b8]">{inventoryCount}</span>
            </button>

            <button
              type="button"
              onClick={onOpenClues}
              title="Clues Journal"
              className="flex h-9 items-center gap-1.5 rounded-lg border border-white/12 bg-[#090d14]/88 px-2.5 text-xs font-medium text-[#e6e1d6] transition-colors hover:border-[#d4a259]/50 hover:text-[#f3cf85] sm:h-10 sm:px-3"
            >
              <BookOpen className="h-4 w-4 shrink-0 text-[#d4a259]" />
              <span className="hidden whitespace-nowrap lg:inline">Clues</span>
              <span className="font-mono-tabular text-[#9aa5b8]">{clueCount}</span>
            </button>

            <button
              type="button"
              onClick={onOpenReference}
              title="All 20 Chambers"
              className="hidden h-10 items-center gap-1.5 rounded-lg border border-white/12 bg-[#090d14]/88 px-3 text-xs font-medium text-[#e6e1d6] transition-colors hover:border-[#d4a259]/50 hover:text-[#f3cf85] xl:flex"
            >
              <ImageIcon className="h-4 w-4 shrink-0 text-[#d4a259]" />
              <span className="whitespace-nowrap">Rooms</span>
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
              title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border bg-[#090d14]/88 transition-colors sm:h-10 sm:w-10 ${
                isMuted
                  ? 'border-rose-400/45 text-rose-300 hover:border-rose-300'
                  : 'border-white/12 text-[#e6e1d6] hover:border-[#d4a259]/50 hover:text-[#f3cf85]'
              }`}
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={onPause}
              aria-label="Pause Game"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/12 bg-[#090d14]/88 text-[#e6e1d6] transition-colors hover:border-[#d4a259]/50 hover:text-[#f3cf85] sm:h-10 sm:w-10"
            >
              <Pause className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Guided Mode Objective Cue + Live 3D Golden Compass Arrow (Hidden in Veteran Mode) */}
        {(!isVeteran || isDoorOpen) && (
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {!isVeteran && compassGuide && (
              <div
                className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold shadow-md ${
                  compassGuide.isExit
                    ? 'border-emerald-400/60 bg-emerald-950/90 text-emerald-200'
                    : 'border-[#f3cf85]/55 bg-[#19150e]/92 text-[#ffe3a3]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/10"
                >
                  <Navigation
                    className={`h-3.5 w-3.5 fill-current transition-transform duration-100 ${
                      compassGuide.isExit ? 'text-emerald-300' : 'text-[#ffd77a]'
                    }`}
                    style={{ transform: `rotate(${compassGuide.angleDeg.toFixed(1)}deg)` }}
                  />
                </span>
                <span className="max-w-[38vw] truncate sm:max-w-[180px]">
                  {compassGuide.label}
                </span>
                <span className="font-mono-tabular text-[10px] opacity-80">
                  {compassGuide.distanceMeters.toFixed(1)}m
                </span>
              </div>
            )}

            <div
              className={`inline-flex max-w-[92vw] items-center gap-2 rounded-lg border px-3 py-1.5 text-[11px] shadow-md sm:max-w-xl sm:text-xs ${
                isDoorOpen
                  ? 'border-emerald-400/55 bg-emerald-950/90 font-semibold text-emerald-200'
                  : 'border-[#d4a259]/35 bg-[#090d14]/84 text-[#e3dac7]'
              }`}
            >
              {isDoorOpen ? (
                <DoorOpen className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              ) : (
                <Compass className="h-3.5 w-3.5 shrink-0 text-[#e7be72]" />
              )}
              <span className="truncate">
                {isDoorOpen
                  ? 'Exit Door Open! Walk through the glowing doorway to finish.'
                  : `Goal: ${level.objective}`}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Center Reticle & Contextual Interact Prompt */}
      <div className="pointer-events-none fixed inset-0 flex flex-col items-center justify-center">
        <div
          className={`rounded-full transition-transform duration-150 ${
            target
              ? 'h-3 w-3 scale-110 border-2 border-[#f3cf85] bg-[#d4a259]/40'
              : 'h-1.5 w-1.5 bg-white/75'
          }`}
        />
        {target && (
          <div className="pointer-events-auto mt-3 flex flex-col items-center gap-0.5 rounded-lg border border-[#d4a259]/45 bg-[#090d14]/92 px-3.5 py-1.5 text-center shadow-xl">
            <span className="text-xs font-semibold text-[#f3ebd8]">{target.label}</span>
            <button
              type="button"
              onClick={onInteract}
              className="text-[11px] font-medium text-[#e7be72] hover:underline"
            >
              {showTouchControls
                ? `Tap to ${target.actionHint}`
                : `Press E or Click — ${target.actionHint}`}
            </button>
          </div>
        )}
      </div>

      {/* Transient Notification Toast */}
      {toastMessage && (
        <div className="fixed left-1/2 top-24 z-30 max-w-[85vw] -translate-x-1/2 rounded-lg border border-[#d4a259]/45 bg-[#0d1320]/95 px-3.5 py-2 text-center text-xs font-medium text-[#f5dfb0] shadow-xl sm:top-28">
          {toastMessage}
        </div>
      )}

      {/* Bottom Area: Radio Subtitles clear of Mobile Controls in both Portrait & Landscape */}
      <div
        className={`flex flex-col items-center gap-2 ${
          showTouchControls ? 'px-4 pb-36 sm:px-40 sm:pb-4' : 'px-4 pb-4 sm:pb-5'
        }`}
      >
        {activeSubtitle && (
          <div className="w-full max-w-lg rounded-lg border border-white/12 bg-[#090d14]/92 px-3.5 py-2.5 text-center shadow-lg sm:px-5 sm:py-3">
            <div className="text-[10px] font-semibold tracking-wide text-[#d4a259] sm:text-[11px]">
              {activeSubtitle.speaker}
            </div>
            <p className="mt-0.5 text-xs leading-relaxed text-[#ece6da] sm:text-sm">
              {activeSubtitle.text}
            </p>
          </div>
        )}

        {!showTouchControls && (
          <div className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-1 rounded-md border border-white/8 bg-[#090d14]/75 px-3.5 py-1.5 text-[11px] text-[#9aa5b8]">
            <span>WASD Move</span>
            <span aria-hidden="true">·</span>
            <span>{pointerLocked ? 'Mouse Look Active' : 'Click or Drag to Look'}</span>
            <span aria-hidden="true">·</span>
            <span>E Interact</span>
            <span aria-hidden="true">·</span>
            <span>I Items</span>
            <span aria-hidden="true">·</span>
            <span>J Clues</span>
            {!isVeteran && (
              <>
                <span aria-hidden="true">·</span>
                <span>H Hint</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>ESC Pause</span>
          </div>
        )}
      </div>

      {showTouchControls && (
        <MobileControls onMove={onMobileMove} onInteract={onInteract} target={target} />
      )}
    </div>
  );
};
