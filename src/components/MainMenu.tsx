import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Compass,
  Crown,
  Download,
  Flame,
  HelpCircle,
  Lock,
  Play,
  RotateCcw,
  Settings,
  Shield,
  Sparkles,
  Star,
  Timer,
  Trophy,
  X,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../data/achievements';
import {
  countLevel20PrereqsSolved,
  DIFFICULTY_TIERS,
  isLevel20Unlocked,
  LEVELS,
  TIER_ORDER,
} from '../data/levels';
import { type CurrencyCode, formatPrice, PRICING } from '../sdk/paymentGateway';
import type { DifficultyTier, LevelId, PlayStyle, SaveData } from '../types/game';
import { countTotalStars, countVeteranClears, formatRunTime } from '../utils/mastery';
import { LevelArtwork } from './LevelArtwork';

export interface RecentCompletionSummary {
  completedId: LevelId;
  nextId: LevelId | null;
  runSeconds: number;
  stars: 1 | 2 | 3;
  isNewBestTime: boolean;
  veteranCleared: boolean;
}

interface MainMenuProps {
  saveData: SaveData | null;
  currency: CurrencyCode;
  playStyle: PlayStyle;
  recentCompletion: RecentCompletionSummary | null;
  onChangePlayStyle: (style: PlayStyle) => void;
  onDismissCompletion: () => void;
  onNewGame: () => void;
  onContinue: () => void;
  onOpenQuickStart: () => void;
  onOpenTrophies: () => void;
  onOpenGallery: () => void;
  onOpenInstructions: () => void;
  onOpenPremium: () => void;
  onOpenSettings: () => void;
  onOpenCredits: () => void;
  onSelectLevel: (levelId: LevelId) => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  saveData,
  currency,
  playStyle,
  recentCompletion,
  onChangePlayStyle,
  onDismissCompletion,
  onNewGame,
  onContinue,
  onOpenQuickStart,
  onOpenTrophies,
  onOpenGallery,
  onOpenInstructions,
  onOpenPremium,
  onOpenSettings,
  onOpenCredits,
  onSelectLevel,
}) => {
  const savedLevel = saveData ? LEVELS[saveData.currentLevel] : null;
  const solvedLevels = saveData?.solvedLevels ?? [];
  const solvedCount = solvedLevels.length;
  const totalStars = countTotalStars(saveData?.levelRecords);
  const veteranClears = countVeteranClears(saveData?.levelRecords);
  const trophyCount = saveData?.unlockedAchievements?.length ?? 0;

  const initialTier: DifficultyTier = recentCompletion?.nextId
    ? LEVELS[recentCompletion.nextId].tier
    : savedLevel
      ? savedLevel.tier
      : 'beginner';

  const [selectedTier, setSelectedTier] = useState<DifficultyTier>(initialTier);
  const [downloadingHtml, setDownloadingHtml] = useState(false);

  const handleDownloadStandaloneHtml = async () => {
    if (downloadingHtml) return;
    setDownloadingHtml(true);
    try {
      const res = await fetch('./the-last-room-standalone.html');
      if (!res.ok) throw new Error('File unavailable');
      const htmlText = await res.text();
      const blob = new Blob([htmlText], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'index.html';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch {
      // Fallback: direct anchor download
      const a = document.createElement('a');
      a.href = './the-last-room-standalone.html';
      a.download = 'index.html';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } finally {
      setDownloadingHtml(false);
    }
  };

  useEffect(() => {
    if (recentCompletion?.nextId) {
      setSelectedTier(LEVELS[recentCompletion.nextId].tier);
    }
  }, [recentCompletion]);

  const activeTierConfig = DIFFICULTY_TIERS[selectedTier];
  const tierSolvedCount = activeTierConfig.levelIds.filter((id) =>
    solvedLevels.includes(id),
  ).length;

  const completedLevel = recentCompletion ? LEVELS[recentCompletion.completedId] : null;
  const unlockedNextLevel = recentCompletion?.nextId ? LEVELS[recentCompletion.nextId] : null;
  const justFinishedTier =
    completedLevel &&
    unlockedNextLevel &&
    completedLevel.tier !== unlockedNextLevel.tier;

  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between bg-gradient-to-r from-[#070b12]/94 via-[#090e18]/82 to-[#070b12]/70 p-5 sm:p-8 lg:p-11 overflow-y-auto mansion-scroll">
      {/* Subtle top metadata line with Mastery Stars & Veteran Clears */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9aa5b8]">
        <div className="flex flex-wrap items-center gap-2">
          <span>3D Mystery Escape Room</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular text-[#d4a259]">{solvedCount}/20 Cleared</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 font-mono-tabular text-[#f5cf78]">
            <Star className="h-3.5 w-3.5 fill-current" />
            {totalStars}/60 Stars
          </span>
          {veteranClears > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 font-mono-tabular text-amber-400">
                <Flame className="h-3.5 w-3.5" />
                {veteranClears} Veteran
              </span>
            </>
          )}
        </div>
        {saveData && saveData.endingsUnlocked.length > 0 && (
          <div className="flex items-center gap-1.5 text-[#e7be72]">
            <Sparkles className="h-3.5 w-3.5" />
            <span className="font-mono-tabular">
              {saveData.endingsUnlocked.length}/3 Endings
            </span>
          </div>
        )}
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#c89342] via-[#f2ca78] to-emerald-400 transition-all duration-500"
            style={{ width: `${Math.min(100, Math.round((solvedCount / 20) * 100))}%` }}
          />
        </div>
      </div>

      {/* Completion Banner when returned straight out after clearing a level */}
      {completedLevel && recentCompletion && (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-emerald-400/45 bg-[#0d1f1c]/95 px-4 py-3 text-xs sm:text-sm shadow-lg">
          <div className="flex items-start gap-2.5 text-[#e9f5f0]">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-emerald-300">
                  {justFinishedTier
                    ? `${DIFFICULTY_TIERS[completedLevel.tier].label} Tasks Complete!`
                    : `Level ${completedLevel.id}: ${completedLevel.title} Cleared!`}
                </span>
                <span className="inline-flex items-center gap-0.5 text-[#ffd978]">
                  {[1, 2, 3].map((n) => (
                    <Star
                      key={n}
                      className={`h-3.5 w-3.5 ${
                        n <= recentCompletion.stars ? 'fill-current' : 'opacity-25'
                      }`}
                    />
                  ))}
                </span>
                <span className="inline-flex items-center gap-1 rounded bg-white/10 px-2 py-0.5 font-mono-tabular text-[11px] text-[#e8f5ef]">
                  <Timer className="h-3 w-3 text-[#f3cf85]" />
                  {formatRunTime(recentCompletion.runSeconds)}
                  {recentCompletion.isNewBestTime && (
                    <span className="ml-1 font-bold text-[#ffd978]">NEW BEST</span>
                  )}
                </span>
                {recentCompletion.veteranCleared && (
                  <span className="inline-flex items-center gap-1 rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                    <Flame className="h-3 w-3" />
                    VETERAN
                  </span>
                )}
              </div>
              <div className="mt-0.5 text-xs text-[#c5d6cf]">
                {unlockedNextLevel
                  ? justFinishedTier
                    ? `Next up: ${DIFFICULTY_TIERS[unlockedNextLevel.tier].label} Tier (${DIFFICULTY_TIERS[unlockedNextLevel.tier].levelIds.length} Levels) starting with Level ${unlockedNextLevel.id}.`
                    : `Select Level ${unlockedNextLevel.id} (${unlockedNextLevel.title}) or replay to beat your time.`
                  : 'All 20 chambers across Beginner to Expert have been conquered!'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismissCompletion}
            aria-label="Dismiss completion notice"
            className="rounded-md p-1 text-[#9bb8ad] hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main Split Content: Stacks cleanly in Portrait, 2-column split in Landscape & Desktop */}
      <div className="my-auto grid grid-cols-1 items-start gap-6 py-4 sm:grid-cols-12 sm:gap-6 lg:gap-10 lg:py-5">
        <div className="space-y-4 sm:col-span-5 sm:pt-4 lg:space-y-5">
          <div className="space-y-2 lg:space-y-3">
            <div className="flex items-center gap-3">
              <img
                src="./assets/aistudio/the_last_room_logo.png"
                alt="THE LAST ROOM logo"
                referrerPolicy="no-referrer"
                draggable={false}
                className="h-12 w-12 shrink-0 object-contain drop-shadow-[0_4px_14px_rgba(212,162,89,0.35)] sm:h-14 sm:w-14"
              />
              <p className="text-[11px] font-medium tracking-[0.2em] text-[#d4a259] lg:text-xs">
                BEFORE MIDNIGHT STRIKES
              </p>
            </div>
            <h1
              className="font-display text-3xl font-bold tracking-wide text-[#f5efe2] sm:text-3xl md:text-4xl lg:text-6xl"
              style={{ textWrap: 'balance' }}
            >
              THE LAST ROOM
            </h1>
            <p className="max-w-md text-xs leading-relaxed text-[#b9c3d1] lg:text-sm">
              Progress from Beginner to Expert tasks across 20 separate 3D chambers. Every tier
              expands the mansion with more rooms, deeper shadows, and harder puzzles.
            </p>
          </div>

          <div className="flex max-w-sm flex-col gap-2 sm:max-w-xs">
            {saveData && savedLevel && (
              <button
                type="button"
                onClick={onContinue}
                className="flex items-center justify-between rounded-lg bg-[#d4a259] px-4 py-3 text-left text-xs font-semibold text-[#090d14] transition-colors hover:bg-[#e5b86e] lg:px-5 lg:py-3.5 lg:text-sm"
              >
                <span className="flex items-center gap-2">
                  <Play className="h-4 w-4 fill-current" />
                  Continue
                </span>
                <span className="truncate pl-2 text-[11px] font-medium text-[#2b1f0c] lg:text-xs">
                  Lv {savedLevel.id} · {DIFFICULTY_TIERS[savedLevel.tier].label}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onNewGame}
              className={`flex items-center gap-2 rounded-lg px-4 py-3 text-xs font-semibold transition-colors lg:px-5 lg:py-3.5 lg:text-sm ${
                saveData
                  ? 'border border-white/15 bg-[#101724]/90 text-[#ece6da] hover:border-[#d4a259]/50 hover:bg-[#172133]'
                  : 'bg-[#d4a259] text-[#090d14] hover:bg-[#e5b86e]'
              }`}
            >
              {saveData ? (
                <RotateCcw className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4 fill-current" />
              )}
              New Game (Beginner · Lv 1)
            </button>

            <button
              type="button"
              onClick={onOpenInstructions}
              className="flex items-center justify-between rounded-lg border border-[#d4a259]/45 bg-[#121a2a]/95 px-4 py-2.5 text-xs font-semibold text-[#f3e5c6] transition-colors hover:border-[#f3cf85] hover:bg-[#1a253b] lg:px-5 lg:py-3 lg:text-sm"
            >
              <span className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-[#e7be72]" />
                Level Instructions (All 20)
              </span>
              <span className="font-mono-tabular text-[10px] font-semibold text-[#f3cf85]">
                {saveData?.isPremium
                  ? 'Unlocked'
                  : `Paid · ${formatPrice(PRICING.singleLevel, currency)}+`}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenPremium}
              className={`flex items-center justify-between rounded-lg border px-4 py-2.5 text-xs font-bold transition-all lg:px-5 lg:py-3 lg:text-sm ${
                saveData?.isPremium
                  ? 'border-emerald-400/50 bg-emerald-950/70 text-emerald-200 hover:border-emerald-300'
                  : 'border-[#f3cf85]/60 bg-gradient-to-r from-[#2c1f0c] via-[#1c1614] to-[#2c1f0c] text-[#ffe29e] hover:border-[#ffe29e]'
              }`}
            >
              <span className="flex items-center gap-2">
                <Crown className="h-4 w-4 text-[#f3cf85]" />
                {saveData?.isPremium ? 'Premium Pass Active' : 'Premium Walkthrough Pass'}
              </span>
              <span className="font-mono-tabular text-[10px] font-bold text-[#f3cf85]">
                {saveData?.isPremium ? 'VIP' : formatPrice(PRICING.fullPremium, currency)}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenTrophies}
              className="flex items-center justify-between rounded-lg border border-white/15 bg-[#101724]/90 px-4 py-2.5 text-xs font-medium text-[#e2dcd0] transition-colors hover:border-[#d4a259]/50 hover:bg-[#172133] lg:px-5 lg:py-3 lg:text-sm"
            >
              <span className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-[#f3cf85]" />
                Trophies &amp; Veteran Ranks
              </span>
              <span className="font-mono-tabular text-[11px] font-semibold text-[#d4a259]">
                {trophyCount}/{ACHIEVEMENTS.length}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenGallery}
              className="flex items-center gap-2 rounded-lg border border-white/15 bg-[#101724]/90 px-4 py-2.5 text-xs font-medium text-[#e2dcd0] transition-colors hover:border-[#d4a259]/50 hover:bg-[#172133] lg:px-5 lg:py-3 lg:text-sm"
            >
              <BookOpen className="h-4 w-4 text-[#d4a259]" />
              All 20 Chambers &amp; Tiers
            </button>

            <div className="grid grid-cols-3 gap-2 pt-0.5">
              <button
                type="button"
                onClick={onOpenQuickStart}
                className="flex items-center justify-center gap-1 rounded-lg border border-white/12 bg-[#0d131f]/85 px-2.5 py-2.5 text-xs font-medium text-[#c9d2df] transition-colors hover:border-[#d4a259]/50 hover:text-white"
              >
                <HelpCircle className="h-3.5 w-3.5 text-[#d4a259]" />
                Guide
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                className="flex items-center justify-center gap-1 rounded-lg border border-white/12 bg-[#0d131f]/85 px-2.5 py-2.5 text-xs font-medium text-[#c9d2df] transition-colors hover:border-white/25 hover:text-white"
              >
                <Settings className="h-3.5 w-3.5 text-[#d4a259]" />
                Settings
              </button>
              <button
                type="button"
                onClick={onOpenCredits}
                className="flex items-center justify-center gap-1 rounded-lg border border-white/12 bg-[#0d131f]/85 px-2.5 py-2.5 text-xs font-medium text-[#c9d2df] transition-colors hover:border-white/25 hover:text-white"
              >
                Credits
              </button>
            </div>

            {import.meta.env.DEV && (
              <button
                type="button"
                onClick={handleDownloadStandaloneHtml}
                disabled={downloadingHtml}
                className="mt-1 flex items-center justify-between rounded-lg border border-emerald-400/50 bg-emerald-950/75 px-4 py-2.5 text-xs font-bold text-emerald-200 transition-colors hover:border-emerald-300 hover:bg-emerald-900/80 disabled:opacity-60 lg:px-5 lg:py-3"
              >
                <span className="flex items-center gap-2">
                  <Download className="h-4 w-4 text-emerald-300" />
                  {downloadingHtml ? 'Preparing index.html...' : 'Download Standalone index.html'}
                </span>
                <span className="font-mono-tabular text-[10px] text-emerald-300">3.5 MB</span>
              </button>
            )}
          </div>
        </div>

        {/* Right/Bottom Level Select: Play Style Toggle + 5 Escalating Tiers + Centered Golden Path */}
        <div className="sm:col-span-7">
          {/* New Player vs Veteran Mode Switcher */}
          <div className="mb-3 grid grid-cols-2 gap-2 rounded-xl border border-[#d4a259]/25 bg-[#0c121e]/92 p-2">
            <button
              type="button"
              onClick={() => onChangePlayStyle('guided')}
              className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-all ${
                playStyle === 'guided'
                  ? 'border-emerald-400/60 bg-emerald-950/55 text-emerald-200 shadow-[0_0_14px_rgba(52,211,153,0.18)]'
                  : 'border-white/10 bg-[#101725] text-[#9aa5b8] hover:border-white/25 hover:text-white'
              }`}
            >
              <Shield className="h-4 w-4 shrink-0" />
              <div className="min-w-0">
                <div className="font-bold leading-tight">Guided Mode</div>
                <div className="truncate text-[10px] opacity-80">New Players · Goals &amp; Hints</div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => onChangePlayStyle('veteran')}
              className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-all ${
                playStyle === 'veteran'
                  ? 'border-amber-400/70 bg-[#2a1a0c] text-[#ffe099] shadow-[0_0_14px_rgba(245,158,11,0.22)]'
                  : 'border-white/10 bg-[#101725] text-[#9aa5b8] hover:border-white/25 hover:text-white'
              }`}
            >
              <Flame className="h-4 w-4 shrink-0" />
              <div className="min-w-0">
                <div className="font-bold leading-tight">Veteran Mode</div>
                <div className="truncate text-[10px] opacity-80">Old Pros · No Hints &amp; Par Speedrun</div>
              </div>
            </button>
          </div>

          {/* Escalating Task Tier Selector Bar */}
          <div className="mb-3 rounded-xl border border-[#d4a259]/25 bg-[#0c121e]/92 p-3">
            <div className="mb-2 flex items-center justify-between text-[11px]">
              <span className="font-display font-semibold tracking-wider text-[#e7be72]">
                TASK DIFFICULTY TIERS
              </span>
              <span className="font-mono-tabular text-[#9aa5b8]">
                Levels grow 2 → 3 → 4 → 5 → 6
              </span>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {TIER_ORDER.map((tierKey) => {
                const t = DIFFICULTY_TIERS[tierKey];
                const isActive = selectedTier === tierKey;
                const clearedInTier = t.levelIds.filter((id) =>
                  solvedLevels.includes(id),
                ).length;
                const allCleared = clearedInTier === t.levelIds.length;

                return (
                  <button
                    key={tierKey}
                    type="button"
                    onClick={() => setSelectedTier(tierKey)}
                    className={`flex flex-col items-center rounded-lg border px-1.5 py-2 text-center transition-all ${
                      isActive
                        ? `${t.badgeBgClass} ${t.borderClass} shadow-[0_0_16px_rgba(212,162,89,0.2)]`
                        : 'border-white/10 bg-[#101725] hover:border-[#d4a259]/45'
                    }`}
                  >
                    <span
                      className={`text-[10px] font-bold tracking-wide sm:text-xs ${
                        isActive ? t.textClass : 'text-[#dce3ee]'
                      }`}
                    >
                      {t.label}
                    </span>
                    <span className="mt-0.5 font-mono-tabular text-[9px] text-[#9aa5b8] sm:text-[10px]">
                      {allCleared
                        ? `✓ ${t.levelIds.length}/${t.levelIds.length}`
                        : `${clearedInTier}/${t.levelIds.length} Lv`}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Tier Header & Progress Bar */}
            <div className="mt-3 flex flex-col items-center border-t border-white/8 pt-2.5 text-center">
              <div className="flex items-center gap-2 text-xs">
                <span className={`font-display font-bold ${activeTierConfig.textClass}`}>
                  {activeTierConfig.label} Tasks
                </span>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <span className="text-[#e7be72]">{activeTierConfig.tagline}</span>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <span className="font-mono-tabular text-[#b9c3d1]">
                  {tierSolvedCount}/{activeTierConfig.levelIds.length} Cleared
                </span>
              </div>
              <p className="mt-1 max-w-lg text-[11px] leading-relaxed text-[#9aa5b8]">
                {activeTierConfig.description}
              </p>
              <div className="mt-2 h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${(tierSolvedCount / activeTierConfig.levelIds.length) * 100}%`,
                    backgroundColor: activeTierConfig.accentHex,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Centered Ornate Vertical Spine Path for Selected Tier Levels */}
          <div className="mansion-scroll relative sm:max-h-[56vh] sm:overflow-y-auto sm:pr-2">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-6 left-1/2 top-4 w-[2px] -translate-x-1/2 bg-gradient-to-b from-[#d4a259]/10 via-[#d4a259]/55 to-[#d4a259]/10"
            />

            <div className="relative z-10 mx-auto flex w-full max-w-md flex-col items-center gap-4 sm:max-w-xl">
              {activeTierConfig.levelIds.map((id) => {
                const lvl = LEVELS[id];
                const isSolved = solvedLevels.includes(id);
                const isLocked = id === 20 && !isLevel20Unlocked(solvedLevels);
                const prereqSolved = isLocked ? countLevel20PrereqsSolved(solvedLevels) : 19;
                const isHighlightedNext = !isLocked && recentCompletion?.nextId === id;
                const record = saveData?.levelRecords?.[id];

                return (
                  <div key={id} className="flex w-full shrink-0 flex-col items-center">
                    {/* Centered Level Crest Node */}
                    <div
                      className={`mb-2 flex h-8 w-8 items-center justify-center rounded-full border-2 font-display text-[11px] font-bold shadow-md ${
                        isLocked
                          ? 'border-slate-500/70 bg-[#121621] text-slate-400'
                          : isSolved
                            ? 'border-emerald-400 bg-[#0d221c] text-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.3)]'
                            : isHighlightedNext
                              ? 'border-[#f3cf85] bg-[#2a1f0e] text-[#f7dca0] shadow-[0_0_14px_rgba(212,162,89,0.45)]'
                              : `${activeTierConfig.borderClass} bg-[#111927] ${activeTierConfig.textClass}`
                      }`}
                    >
                      {isLocked ? (
                        <Lock className="h-3.5 w-3.5" />
                      ) : isSolved ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        lvl.roman
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => {
                        if (!isLocked) onSelectLevel(id);
                      }}
                      className={`group relative w-full overflow-hidden rounded-xl border bg-gradient-to-b from-[#131c2c] to-[#0a0f18] text-center shadow-[0_10px_28px_rgba(0,0,0,0.5)] transition-all ${
                        isLocked
                          ? 'cursor-not-allowed border-slate-600/45 opacity-85'
                          : isHighlightedNext
                            ? 'border-[#e7be72] ring-1 ring-[#d4a259]/50'
                            : isSolved
                              ? 'border-emerald-400/40 hover:border-emerald-400/75'
                              : 'border-[#d4a259]/28 hover:border-[#e7be72]/75'
                      }`}
                    >
                      {/* Fixed-height Artwork Header */}
                      <div className="relative h-36 w-full shrink-0 overflow-hidden bg-[#0c121e] sm:h-40">
                        <LevelArtwork
                          level={lvl}
                          className={
                            isLocked
                              ? 'opacity-35 grayscale'
                              : 'transition-transform duration-500 group-hover:scale-105'
                          }
                        />
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1019] via-[#0b1019]/25 to-[#060910]/45" />

                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute left-2 top-2 h-3 w-3 border-l-2 border-t-2 border-[#e7be72]/60"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute right-2 top-2 h-3 w-3 border-r-2 border-t-2 border-[#e7be72]/60"
                        />

                        {/* Centered Top Tier & Level Label */}
                        <div className="absolute inset-x-0 top-2.5 flex justify-center">
                          <span
                            className={`rounded border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] ${
                              isLocked
                                ? 'border-slate-500/60 bg-[#090d14]/90 text-slate-300'
                                : 'border-[#d4a259]/35 bg-[#090d14]/84 text-[#e7be72]'
                            }`}
                          >
                            {isLocked
                              ? `Locked · ${prereqSolved}/19 Cleared`
                              : `${activeTierConfig.label} · Level ${lvl.id}`}
                          </span>
                        </div>

                        {isLocked && (
                          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-400/60 bg-[#090d14]/85 text-slate-200 shadow-lg">
                              <Lock className="h-5 w-5" />
                            </div>
                          </div>
                        )}

                        {/* Centered Title Overlay */}
                        <div className="absolute inset-x-3 bottom-2.5 text-center">
                          <div className="font-display text-base font-bold tracking-wide text-[#faf3e6] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] sm:text-lg">
                            {lvl.title}
                          </div>
                          <div className="mt-0.5 text-[11px] text-[#cfd8e6]">
                            {isLocked ? 'Clear Levels 1–19 to unlock the finale' : lvl.taskSummary}
                          </div>
                        </div>
                      </div>

                      {/* Centered Bottom Bar with Mastery Stars & Best Time */}
                      <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 border-t border-white/8 px-4 py-2.5 text-xs">
                        {isLocked ? (
                          <span className="flex items-center gap-1.5 font-semibold text-slate-300">
                            <Lock className="h-3 w-3" />
                            Locked · Clear {prereqSolved}/19 Levels
                          </span>
                        ) : (
                          <>
                            {record ? (
                              <>
                                <span className="inline-flex items-center gap-0.5 text-[#ffd978]">
                                  {[1, 2, 3].map((n) => (
                                    <Star
                                      key={n}
                                      className={`h-3.5 w-3.5 ${
                                        n <= record.stars ? 'fill-current' : 'opacity-25'
                                      }`}
                                    />
                                  ))}
                                </span>
                                <span className="inline-flex items-center gap-1 font-mono-tabular text-[11px] text-[#b9c3d1]">
                                  <Timer className="h-3 w-3 text-[#d4a259]" />
                                  {formatRunTime(record.bestSeconds)}
                                </span>
                                {record.veteranCleared && (
                                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-400">
                                    <Flame className="h-3 w-3" />
                                    Vet
                                  </span>
                                )}
                              </>
                            ) : isSolved ? (
                              <span className="font-semibold text-emerald-400">Task Cleared</span>
                            ) : isHighlightedNext ? (
                              <span className="font-semibold text-[#f3cf85]">Next Task</span>
                            ) : (
                              <span className={activeTierConfig.textClass}>
                                {activeTierConfig.label} Task
                              </span>
                            )}
                            <span aria-hidden="true" className="text-white/25">
                              ·
                            </span>
                            <span className="flex items-center gap-1 font-semibold text-[#e7be72] transition-colors group-hover:text-[#fff1d0]">
                              <Play className="h-3 w-3 fill-current" />
                              {isSolved ? 'Replay' : 'Play Level'}
                            </span>
                          </>
                        )}
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Quiet footer */}
      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-3 text-[11px] text-[#7f8a9c]">
        <span>WASD + Mouse Look on Desktop · Virtual Joystick + Swipe Look on Mobile</span>
        <span>Built with Three.js · Portrait &amp; Landscape Ready</span>
      </footer>
    </div>
  );
};
