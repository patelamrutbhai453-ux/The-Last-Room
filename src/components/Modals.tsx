import React, { useState } from 'react';
import {
  ArrowRight,
  Backpack,
  BookOpen,
  CheckCircle2,
  Cog,
  Compass,
  FlaskConical,
  Gem,
  KeyRound,
  Lock,
  Play,
  Radio,
  RotateCcw,
  Save,
  Sparkles,
  X,
} from 'lucide-react';
import {
  countLevel20PrereqsSolved,
  DIFFICULTY_TIERS,
  ENDINGS,
  isLevel20Unlocked,
  LEVEL_ORDER,
  LEVELS,
  TIER_ORDER,
} from '../data/levels';
import type {
  ClueEntry,
  DifficultyTier,
  EndingId,
  GameSettings,
  InventoryItem,
  LevelConfig,
  LevelId,
} from '../types/game';
import { LevelArtwork } from './LevelArtwork';

function renderItemIcon(icon: InventoryItem['icon']) {
  switch (icon) {
    case 'key':
      return <KeyRound className="h-5 w-5 text-[#e7be72]" />;
    case 'gear':
      return <Cog className="h-5 w-5 text-[#e7be72]" />;
    case 'vial':
      return <FlaskConical className="h-5 w-5 text-[#4ef5c8]" />;
    case 'crystal':
      return <Gem className="h-5 w-5 text-[#66ecff]" />;
    case 'radio':
      return <Radio className="h-5 w-5 text-[#e7be72]" />;
    default:
      return <Compass className="h-5 w-5 text-[#e7be72]" />;
  }
}

export const InventoryCluesModal: React.FC<{
  initialTab: 'inventory' | 'clues';
  inventory: InventoryItem[];
  clues: ClueEntry[];
  onClose: () => void;
}> = ({ initialTab, inventory, clues, onClose }) => {
  const [tab, setTab] = useState<'inventory' | 'clues'>(initialTab);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4">
      <div className="flex max-h-[82vh] w-full max-w-2xl flex-col rounded-xl border border-[#d4a259]/30 bg-[#0c111b] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-2 rounded-lg bg-[#141c2b] p-1">
            <button
              type="button"
              onClick={() => setTab('inventory')}
              className={`flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                tab === 'inventory'
                  ? 'bg-[#d4a259] text-[#090d14]'
                  : 'text-[#b5bfce] hover:text-white'
              }`}
            >
              <Backpack className="h-3.5 w-3.5" />
              Inventory ({inventory.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('clues')}
              className={`flex items-center gap-2 rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                tab === 'clues'
                  ? 'bg-[#d4a259] text-[#090d14]'
                  : 'text-[#b5bfce] hover:text-white'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              Clues Journal ({clues.length})
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-[#9aa5b8] hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mansion-scroll min-h-0 flex-1 overflow-y-auto p-6">
          {tab === 'inventory' ? (
            inventory.length === 0 ? (
              <p className="py-10 text-center text-sm text-[#8d98aa]">
                Your pockets are empty. Search tables, workbenches, and pedestals for keys and artifacts.
              </p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {inventory.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-3.5 rounded-lg border border-white/10 bg-[#121926] p-4"
                  >
                    <div className="mt-0.5 rounded-lg bg-[#1a2436] p-2.5">
                      {renderItemIcon(item.icon)}
                    </div>
                    <div>
                      <div className="text-xs text-[#9aa5b8]">Level {item.levelId}</div>
                      <h3 className="font-display text-sm font-semibold text-[#f3ebd8]">
                        {item.name}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#b2bccb]">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : clues.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#8d98aa]">
              No clues recorded yet. Inspect radios, inscriptions, letters, and paintings to record evidence.
            </p>
          ) : (
            <div className="space-y-3">
              {clues.map((clue) => (
                <div
                  key={clue.id}
                  className="rounded-lg border border-white/10 bg-[#121926] p-4"
                >
                  <div className="flex items-center justify-between text-xs text-[#d4a259]">
                    <span className="font-display font-semibold">{clue.title}</span>
                    <span className="text-[#8d98aa]">Level {clue.levelId}</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#d7d0c2]">{clue.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const ClueReaderModal: React.FC<{
  clue: ClueEntry;
  onClose: () => void;
}> = ({ clue, onClose }) => (
  <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/78 p-4">
    <div className="mansion-scroll max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#d4a259]/45 bg-[#0c111b] p-5 sm:p-6 shadow-2xl">
      <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
        <div>
          <div className="text-[11px] font-medium text-[#d4a259]">
            Clue Recorded · Level {clue.levelId}
          </div>
          <h2 className="mt-0.5 font-display text-lg font-semibold text-[#f5efe2]">
            {clue.title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close inscription"
          className="rounded-lg p-1.5 text-[#9aa5b8] hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-4 rounded-lg border border-[#d4a259]/25 bg-[#121926] px-4 py-3 text-xs font-semibold text-[#f3cf85]">
        {clue.excerpt}
      </div>

      <p className="mt-4 text-sm leading-relaxed text-[#e6dfd2]">{clue.body}</p>

      <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5">
        <span className="text-[11px] text-[#8d98aa]">Saved in your Clues Journal</span>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg bg-[#d4a259] px-5 py-2 text-xs font-semibold text-[#090d14] transition-colors hover:bg-[#e5b86e] sm:text-sm"
        >
          Close
        </button>
      </div>
    </div>
  </div>
);

export const PauseMenuModal: React.FC<{
  level: LevelConfig;
  onResume: () => void;
  onRestartLevel: () => void;
  onSave: () => void;
  onOpenQuickStart: () => void;
  onOpenInstructions: () => void;
  onOpenSettings: () => void;
  onOpenGallery: () => void;
  onMainMenu: () => void;
}> = ({
  level,
  onResume,
  onRestartLevel,
  onSave,
  onOpenQuickStart,
  onOpenInstructions,
  onOpenSettings,
  onOpenGallery,
  onMainMenu,
}) => (
  <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4">
    <div className="w-full max-w-sm rounded-xl border border-[#d4a259]/30 bg-[#0c111b] p-6 shadow-2xl">
      <div className="mb-5 text-center">
        <div className="text-xs text-[#d4a259]">
          Level {level.roman} · {level.title}
        </div>
        <h2 className="mt-1 font-display text-2xl font-bold text-[#f3ebd8]">Paused</h2>
      </div>
      <div className="flex flex-col gap-2.5">
        <button
          type="button"
          onClick={onResume}
          className="rounded-lg bg-[#d4a259] px-4 py-3 text-sm font-semibold text-[#090d14] hover:bg-[#e5b86e]"
        >
          Resume Game
        </button>
        <button
          type="button"
          onClick={onOpenQuickStart}
          className="flex items-center justify-center gap-2 rounded-lg border border-white/12 bg-[#131b29] px-4 py-2.5 text-sm font-medium text-[#e6e1d6] hover:border-[#d4a259]/50"
        >
          How To Play &amp; Mode
        </button>
        <button
          type="button"
          onClick={onOpenInstructions}
          className="flex items-center justify-center gap-2 rounded-lg border border-[#d4a259]/45 bg-[#192233] px-4 py-2.5 text-sm font-semibold text-[#f3cf85] hover:border-[#f3cf85]"
        >
          <Compass className="h-4 w-4 text-[#e7be72]" />
          Level Instructions &amp; Premium
        </button>
        <button
          type="button"
          onClick={onSave}
          className="flex items-center justify-center gap-2 rounded-lg border border-white/12 bg-[#131b29] px-4 py-2.5 text-sm font-medium text-[#e6e1d6] hover:border-[#d4a259]/50"
        >
          <Save className="h-4 w-4 text-[#d4a259]" />
          Save Progress
        </button>
        <button
          type="button"
          onClick={onOpenGallery}
          className="rounded-lg border border-white/12 bg-[#131b29] px-4 py-2.5 text-sm font-medium text-[#e6e1d6] hover:border-[#d4a259]/50"
        >
          All 20 Chambers &amp; Tiers
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          className="rounded-lg border border-white/12 bg-[#131b29] px-4 py-2.5 text-sm font-medium text-[#e6e1d6] hover:border-[#d4a259]/50"
        >
          Settings
        </button>
        <button
          type="button"
          onClick={onRestartLevel}
          className="flex items-center justify-center gap-2 rounded-lg border border-white/12 bg-[#131b29] px-4 py-2.5 text-sm font-medium text-[#e6e1d6] hover:border-white/25"
        >
          <RotateCcw className="h-4 w-4 text-[#9aa5b8]" />
          Restart Chamber
        </button>
        <button
          type="button"
          onClick={onMainMenu}
          className="mt-1 rounded-lg border border-red-400/25 px-4 py-2.5 text-sm font-medium text-red-200 hover:bg-red-950/40"
        >
          Return to Main Menu
        </button>
      </div>
    </div>
  </div>
);

export const SettingsModal: React.FC<{
  settings: GameSettings;
  onChange: (next: GameSettings) => void;
  onClose: () => void;
}> = ({ settings, onChange, onClose }) => {
  const update = <K extends keyof GameSettings>(key: K, value: GameSettings[K]) => {
    onChange({ ...settings, [key]: value });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-md rounded-xl border border-[#d4a259]/30 bg-[#0c111b] p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-3">
          <h2 className="font-display text-lg font-semibold text-[#f3ebd8]">Settings</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="rounded-lg p-1.5 text-[#9aa5b8] hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 text-sm">
          {(
            [
              ['masterVolume', 'Master Volume'],
              ['musicVolume', 'Ambient Music'],
              ['sfxVolume', 'Sound Effects'],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-[#d4dce6]">{label}</span>
                <span className="font-mono-tabular text-[#d4a259]">
                  {Math.round(settings[key] * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings[key]}
                onChange={(e) => update(key, Number(e.target.value))}
                className="w-full cursor-pointer accent-[#d4a259]"
              />
            </div>
          ))}

          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-[#d4dce6]">Look Sensitivity</span>
              <span className="font-mono-tabular text-[#d4a259]">
                {settings.mouseSensitivity.toFixed(1)}x
              </span>
            </div>
            <input
              type="range"
              min={0.4}
              max={2.2}
              step={0.1}
              value={settings.mouseSensitivity}
              onChange={(e) => update('mouseSensitivity', Number(e.target.value))}
              className="w-full cursor-pointer accent-[#d4a259]"
            />
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-[#d4dce6]">Graphics Quality</span>
            <div className="flex gap-1 rounded-lg bg-[#141c2b] p-1">
              {(['low', 'medium', 'high'] as const).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => update('quality', q)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize ${
                    settings.quality === q
                      ? 'bg-[#d4a259] text-[#090d14]'
                      : 'text-[#9aa5b8] hover:text-white'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-[#d4dce6]">Mobile Touch Controls</span>
            <div className="flex gap-1 rounded-lg bg-[#141c2b] p-1">
              {(['auto', 'always', 'off'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => update('touchControlsMode', mode)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium capitalize ${
                    settings.touchControlsMode === mode
                      ? 'bg-[#d4a259] text-[#090d14]'
                      : 'text-[#9aa5b8] hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-[#d4dce6]">Play Style</span>
            <div className="flex gap-1 rounded-lg bg-[#141c2b] p-1">
              {(
                [
                  ['guided', 'Guided'],
                  ['veteran', 'Veteran'],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => update('playStyle', mode)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                    settings.playStyle === mode
                      ? 'bg-[#d4a259] text-[#090d14]'
                      : 'text-[#9aa5b8] hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-between pt-1">
            <span className="text-xs text-[#d4dce6]">Show Radio Subtitles</span>
            <input
              type="checkbox"
              checked={settings.showSubtitles}
              onChange={(e) => update('showSubtitles', e.target.checked)}
              className="h-4 w-4 accent-[#d4a259]"
            />
          </label>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#d4a259] px-5 py-2 text-sm font-semibold text-[#090d14] hover:bg-[#e5b86e]"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export const ReferenceGalleryModal: React.FC<{
  currentLevelId: LevelId;
  solvedLevels: LevelId[];
  onSelectLevel: (levelId: LevelId) => void;
  onClose: () => void;
}> = ({ currentLevelId, solvedLevels, onSelectLevel, onClose }) => {
  const [tierFilter, setTierFilter] = useState<'all' | DifficultyTier>('all');
  const visibleIds: LevelId[] =
    tierFilter === 'all' ? LEVEL_ORDER : DIFFICULTY_TIERS[tierFilter].levelIds;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070d]/90 p-3 sm:p-5">
      <div className="flex h-[90vh] max-h-[860px] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#d4a259]/45 bg-gradient-to-b from-[#0f1624] via-[#0b101a] to-[#080c14] shadow-[0_0_50px_rgba(0,0,0,0.85)]">
        {/* Ornate Centered Header + Tier Filter Bar */}
        <div className="relative shrink-0 border-b border-[#d4a259]/25 bg-gradient-to-b from-[#162033]/85 to-[#0c111b]/60 px-4 py-4 text-center sm:px-8 sm:py-5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chapters"
            className="absolute right-3.5 top-3.5 rounded-lg border border-white/10 bg-[#0d1421] p-1.5 text-[#9aa5b8] transition-colors hover:border-[#d4a259]/50 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#d4a259] sm:text-[11px]">
            Blackwood Estate · {solvedLevels.length}/20 Cleared
          </div>
          <h2 className="mt-1 font-display text-xl font-bold tracking-wide text-[#f7f0e2] sm:text-2xl">
            All 20 Chambers &amp; Task Tiers
          </h2>
          <div className="mx-auto mt-2 flex items-center justify-center gap-2">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-[#d4a259]/70" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#e7be72]" />
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-[#d4a259]/70" />
          </div>

          {/* 5 Escalating Tier Tabs */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
            <button
              type="button"
              onClick={() => setTierFilter('all')}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                tierFilter === 'all'
                  ? 'border-[#e7be72] bg-[#2a1f0e] text-[#f7dca0]'
                  : 'border-white/12 bg-[#101725] text-[#aeb9c9] hover:border-[#d4a259]/45'
              }`}
            >
              All (20)
            </button>
            {TIER_ORDER.map((tk) => {
              const t = DIFFICULTY_TIERS[tk];
              const isSelected = tierFilter === tk;
              return (
                <button
                  key={tk}
                  type="button"
                  onClick={() => setTierFilter(tk)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    isSelected
                      ? `${t.borderClass} ${t.badgeBgClass} ${t.textClass}`
                      : 'border-white/12 bg-[#101725] text-[#aeb9c9] hover:border-[#d4a259]/45'
                  }`}
                >
                  {t.label} ({t.levelIds.length})
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Centered Vertical Path ("Line ke bicho-bich") */}
        <div className="mansion-scroll min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-8">
          <div className="relative mx-auto flex w-full max-w-lg flex-col items-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-6 left-1/2 top-4 w-[2px] -translate-x-1/2 bg-gradient-to-b from-[#d4a259]/15 via-[#d4a259]/60 to-[#d4a259]/15"
            />

            {visibleIds.map((id, index) => {
              const lvl = LEVELS[id];
              const tierCfg = DIFFICULTY_TIERS[lvl.tier];
              const isCurrent = id === currentLevelId;
              const isSolved = solvedLevels.includes(id);
              const isLocked = id === 20 && !isLevel20Unlocked(solvedLevels);
              const prereqSolved = isLocked ? countLevel20PrereqsSolved(solvedLevels) : 19;

              return (
                <div
                  key={id}
                  className="relative z-10 flex w-full shrink-0 flex-col items-center pb-7 last:pb-2"
                >
                  {/* Centered Brass Medallion Node */}
                  <div
                    className={`mb-3 flex h-10 w-10 items-center justify-center rounded-full border-2 font-display text-xs font-bold shadow-lg ${
                      isLocked
                        ? 'border-slate-500/70 bg-[#121621] text-slate-400'
                        : isSolved
                          ? 'border-emerald-400 bg-[#0d221c] text-emerald-300 shadow-[0_0_16px_rgba(52,211,153,0.35)]'
                          : isCurrent
                            ? 'border-[#f3cf85] bg-[#2a1f0e] text-[#f7dca0] shadow-[0_0_18px_rgba(212,162,89,0.45)]'
                            : `${tierCfg.borderClass} bg-[#121a29] ${tierCfg.textClass}`
                    }`}
                  >
                    {isLocked ? (
                      <Lock className="h-4 w-4" />
                    ) : isSolved ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      lvl.roman
                    )}
                  </div>

                  {/* Centered Rich Cinematic Level Card */}
                  <div
                    className={`group relative w-full overflow-hidden rounded-2xl border bg-gradient-to-b from-[#141d2e] via-[#101725] to-[#0b101a] text-center shadow-[0_14px_34px_rgba(0,0,0,0.55)] transition-all ${
                      isLocked
                        ? 'border-slate-600/45 opacity-90'
                        : isCurrent
                          ? 'border-[#e7be72] ring-1 ring-[#d4a259]/45'
                          : isSolved
                            ? 'border-emerald-400/45 hover:border-emerald-400/75'
                            : 'border-[#d4a259]/30 hover:border-[#e7be72]/75'
                    }`}
                  >
                    {/* Full-bleed Artwork Stage */}
                    <div className="relative h-44 w-full shrink-0 overflow-hidden bg-[#080c14] sm:h-52">
                      <LevelArtwork
                        level={lvl}
                        className={
                          isLocked
                            ? 'opacity-35 grayscale'
                            : 'transition-transform duration-500 group-hover:scale-105'
                        }
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101725] via-[#0b101a]/30 to-[#060910]/45" />

                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 border-l-2 border-t-2 border-[#e7be72]/65"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute right-2.5 top-2.5 h-3.5 w-3.5 border-r-2 border-t-2 border-[#e7be72]/65"
                      />

                      {/* Top Center Tier & Level Label */}
                      <div className="absolute inset-x-0 top-3 flex justify-center">
                        <span
                          className={`rounded border px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] ${
                            isLocked
                              ? 'border-slate-500/60 bg-[#090d14]/90 text-slate-300'
                              : `${tierCfg.badgeBgClass} ${tierCfg.borderClass} ${tierCfg.textClass}`
                          }`}
                        >
                          {isLocked
                            ? `Locked · ${prereqSolved}/19 Cleared`
                            : `${tierCfg.label} · Level ${lvl.id}`}
                        </span>
                      </div>

                      {isLocked && (
                        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-400/60 bg-[#090d14]/85 text-slate-200 shadow-lg">
                            <Lock className="h-5 w-5" />
                          </div>
                        </div>
                      )}

                      {/* Bottom Centered Title Overlay */}
                      <div className="absolute inset-x-4 bottom-2.5 text-center">
                        <h3 className="font-display text-lg font-bold tracking-wide text-[#faf3e6] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] sm:text-xl">
                          {lvl.title}
                        </h3>
                        <div className="mt-0.5 text-[11px] font-medium text-[#e7be72]">
                          {isLocked ? 'Clear Levels 1–19 to unlock the finale' : lvl.taskSummary}
                        </div>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="flex flex-col items-center px-5 pb-5 pt-3">
                      <div className="mb-2.5 flex items-center justify-center gap-2 text-[11px] font-semibold">
                        {isLocked ? (
                          <span className="flex items-center gap-1 text-slate-300">
                            <Lock className="h-3.5 w-3.5" />
                            Finale Locked ({prereqSolved}/19)
                          </span>
                        ) : isSolved ? (
                          <span className="flex items-center gap-1 text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Chamber Cleared
                          </span>
                        ) : isCurrent ? (
                          <span className="text-[#f3cf85]">Active Chamber</span>
                        ) : (
                          <span className={tierCfg.textClass}>{tierCfg.label} Tier</span>
                        )}
                        <span aria-hidden="true" className="text-white/25">
                          ·
                        </span>
                        <span className="text-[#c5a468]">{lvl.puzzleTitle}</span>
                      </div>

                      <p className="max-w-md text-xs leading-relaxed text-[#b7c2d2]">
                        {lvl.atmosphereNotes}
                      </p>

                      <button
                        type="button"
                        disabled={isLocked}
                        onClick={() => {
                          if (!isLocked) onSelectLevel(id);
                        }}
                        className={`mt-4 flex w-full max-w-xs items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold tracking-wide transition-all sm:text-sm ${
                          isLocked
                            ? 'cursor-not-allowed border border-slate-600/50 bg-[#141925] text-slate-400'
                            : isCurrent
                              ? 'bg-gradient-to-r from-[#c89342] via-[#e5b86e] to-[#c89342] text-[#090d14] shadow-[0_4px_20px_rgba(212,162,89,0.35)] hover:brightness-110'
                              : 'border border-[#d4a259]/55 bg-[#182336] text-[#f5d593] hover:bg-[#d4a259] hover:text-[#090d14]'
                        }`}
                      >
                        {isLocked ? (
                          <>
                            <Lock className="h-3.5 w-3.5" />
                            Locked · Clear Levels 1–19
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5 fill-current" />
                            {isCurrent
                              ? `Continue Level ${lvl.id}`
                              : isSolved
                                ? `Replay Level ${lvl.id}`
                                : `Enter Level ${lvl.id}`}
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {index < visibleIds.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="mt-4 h-2 w-2 rotate-45 border border-[#d4a259]/70 bg-[#0c111b]"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export const CreditsModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
    <div className="w-full max-w-md rounded-xl border border-[#d4a259]/30 bg-[#0c111b] p-6 shadow-2xl">
      <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
        <h2 className="font-display text-lg font-semibold text-[#f3ebd8]">Credits</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close credits"
          className="rounded-lg p-1.5 text-[#9aa5b8] hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="space-y-3 text-sm text-[#c2cbd8]">
        <p className="font-display text-base font-semibold text-[#f3cf85]">THE LAST ROOM</p>
        <p className="text-xs leading-relaxed">
          3D First-Person Mystery &amp; Escape Room built with Three.js, TypeScript, Vite,
          procedural PBR materials, and Web Audio synthesis for desktop and Android mobile browsers.
        </p>
        <div className="space-y-1.5 border-t border-white/10 pt-3 text-xs text-[#9aa5b8]">
          <div>3D Engine &amp; Shaders · Three.js WebGL PBR Pipeline</div>
          <div>Soundscape &amp; Foley · Real-time Web Audio API Synthesizer</div>
          <div>Web Portal Integration · CrazyGames SDK v3 Adapter &amp; itch.io Ready</div>
          <div>Visual Direction · 6 Approved Reference Plates + 14 Expanded Chambers (20 Levels · 5 Tiers)</div>
        </div>
      </div>
      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg bg-[#d4a259] px-5 py-2 text-sm font-semibold text-[#090d14] hover:bg-[#e5b86e]"
        >
          Close
        </button>
      </div>
    </div>
  </div>
);

export const LevelCompleteModal: React.FC<{
  completedLevel: LevelConfig;
  nextLevel: LevelConfig | null;
  onReturnToMenu: () => void;
}> = ({ completedLevel, nextLevel, onReturnToMenu }) => (
  <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/82 p-4">
    <div className="w-full max-w-lg overflow-hidden rounded-xl border border-[#d4a259]/40 bg-[#0c111b] shadow-2xl">
      <div className="relative aspect-[16/9] w-full bg-[#090d14]">
        <LevelArtwork level={completedLevel} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c111b] via-[#0c111b]/35 to-transparent" />
        <div className="absolute bottom-4 left-6 right-6">
          <div className="text-xs font-medium text-[#e7be72]">
            Level {completedLevel.roman} Completed
          </div>
          <h2 className="font-display text-2xl font-bold text-[#f5efe2]">
            {completedLevel.title}
          </h2>
        </div>
      </div>

      <div className="space-y-4 p-6">
        <p className="text-sm leading-relaxed text-[#c2cbd8]">
          {nextLevel
            ? `Level ${nextLevel.id} (${nextLevel.title}) is now ready in Level Select.`
            : 'Chamber cleared! Return to Level Select to explore any room.'}
        </p>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onReturnToMenu}
            className="flex items-center gap-2 rounded-lg bg-[#d4a259] px-6 py-3 text-sm font-semibold text-[#090d14] hover:bg-[#e5b86e]"
          >
            Back to Level Select
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  </div>
);

export const EndingScreen: React.FC<{
  endingId: EndingId;
  unlockedEndings: EndingId[];
  elapsedSeconds: number;
  onReplayFinalRoom: () => void;
  onMainMenu: () => void;
}> = ({ endingId, unlockedEndings, elapsedSeconds, onReplayFinalRoom, onMainMenu }) => {
  const ending = ENDINGS[endingId] ?? ENDINGS.awakening;
  const mins = Math.floor(elapsedSeconds / 60);
  const secs = Math.floor(elapsedSeconds % 60);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#070a10]/96 p-4 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-xl border border-[#d4a259]/45 bg-[#0c111b] p-7 sm:p-9 shadow-2xl">
        <div className="flex items-center justify-between text-xs text-[#d4a259]">
          <span className="flex items-center gap-1.5 font-medium">
            <Sparkles className="h-4 w-4" />
            The Last Room — Finale
          </span>
          <span className="font-mono-tabular text-[#9aa5b8]">
            Completion Time {mins}m {String(secs).padStart(2, '0')}s · {unlockedEndings.length}/3 Endings
          </span>
        </div>

        <h1 className="mt-3 font-display text-3xl font-bold text-[#f5efe2] sm:text-4xl">
          {ending.title}
        </h1>
        <p className="mt-1.5 text-sm font-medium text-[#e7be72]">{ending.subtitle}</p>

        <div className="mt-6 space-y-3.5 border-y border-white/10 py-5 text-sm leading-relaxed text-[#d7d0c2]">
          {ending.narration.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>

        <p className="mt-4 text-xs text-[#9aa5b8]">{ending.epilogue}</p>

        <div className="mt-7 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onReplayFinalRoom}
            className="rounded-lg border border-white/15 bg-[#141c2b] px-4 py-2.5 text-sm font-medium text-[#ece6da] hover:border-[#d4a259]/50"
          >
            Try Another Ending
          </button>
          <button
            type="button"
            onClick={onMainMenu}
            className="rounded-lg bg-[#d4a259] px-5 py-2.5 text-sm font-semibold text-[#090d14] hover:bg-[#e5b86e]"
          >
            Return to Main Menu
          </button>
        </div>
      </div>
    </div>
  );
};
