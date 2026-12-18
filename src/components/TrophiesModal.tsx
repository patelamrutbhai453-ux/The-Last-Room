import React, { useState } from 'react';
import { Award, CheckCircle2, Flame, Lock, Star, Trophy, X } from 'lucide-react';
import { ACHIEVEMENTS, type TrophyRarity } from '../data/achievements';
import type { SaveData } from '../types/game';
import { countTotalStars, countVeteranClears } from '../utils/mastery';

interface TrophiesModalProps {
  saveData: SaveData;
  onClose: () => void;
}

const RARITY_STYLES: Record<TrophyRarity, { badge: string; border: string; icon: string }> = {
  bronze: {
    badge: 'bg-amber-950/60 text-amber-300 border-amber-500/40',
    border: 'border-amber-500/35',
    icon: 'text-amber-400',
  },
  silver: {
    badge: 'bg-slate-800/80 text-slate-200 border-slate-400/40',
    border: 'border-slate-400/35',
    icon: 'text-slate-200',
  },
  gold: {
    badge: 'bg-[#2e220d] text-[#ffe099] border-[#f3cf85]/55',
    border: 'border-[#f3cf85]/45',
    icon: 'text-[#f3cf85]',
  },
  mythic: {
    badge: 'bg-purple-950/70 text-purple-200 border-purple-400/55',
    border: 'border-purple-400/50',
    icon: 'text-purple-300',
  },
};

export const TrophiesModal: React.FC<TrophiesModalProps> = ({ saveData, onClose }) => {
  const [filter, setFilter] = useState<'all' | 'progression' | 'mastery' | 'veteran'>('all');

  const evaluated = ACHIEVEMENTS.map((ach) => {
    const progress = ach.getProgress(saveData);
    const unlocked =
      progress.current >= progress.target ||
      Boolean(saveData.unlockedAchievements?.includes(ach.id));
    return { ach, progress, unlocked };
  });

  const unlockedCount = evaluated.filter((e) => e.unlocked).length;
  const totalStars = countTotalStars(saveData.levelRecords);
  const veteranCount = countVeteranClears(saveData.levelRecords);

  const visible =
    filter === 'all' ? evaluated : evaluated.filter((e) => e.ach.category === filter);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070d]/92 p-3 sm:p-5">
      <div className="flex h-[90vh] max-h-[840px] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#d4a259]/45 bg-gradient-to-b from-[#101828] via-[#0b101a] to-[#080c14] shadow-[0_0_60px_rgba(0,0,0,0.9)]">
        {/* Header */}
        <div className="relative shrink-0 border-b border-[#d4a259]/25 bg-[#131d30]/95 px-5 py-4 text-center">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close trophies"
            className="absolute right-3.5 top-3.5 rounded-lg border border-white/10 bg-[#0d1421] p-1.5 text-[#9aa5b8] hover:border-[#d4a259]/50 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#e7be72]">
            <Trophy className="h-3.5 w-3.5" />
            <span>Hall of Records</span>
          </div>
          <h2 className="mt-1 font-display text-xl font-bold text-[#faf3e6] sm:text-2xl">
            Trophies &amp; Veteran Ranks
          </h2>

          {/* Summary Stats Row */}
          <div className="mx-auto mt-3 grid max-w-md grid-cols-3 gap-2 text-center">
            <div className="rounded-lg border border-white/10 bg-[#0b111d] py-2">
              <div className="font-mono-tabular text-sm font-bold text-[#ffe29e]">
                {unlockedCount}/{ACHIEVEMENTS.length}
              </div>
              <div className="text-[10px] text-[#9aa5b8]">Trophies</div>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#0b111d] py-2">
              <div className="inline-flex items-center gap-1 font-mono-tabular text-sm font-bold text-[#f5cf78]">
                <Star className="h-3.5 w-3.5 fill-current" />
                {totalStars}/60
              </div>
              <div className="text-[10px] text-[#9aa5b8]">Stars</div>
            </div>
            <div className="rounded-lg border border-white/10 bg-[#0b111d] py-2">
              <div className="inline-flex items-center gap-1 font-mono-tabular text-sm font-bold text-amber-400">
                <Flame className="h-3.5 w-3.5" />
                {veteranCount}/20
              </div>
              <div className="text-[10px] text-[#9aa5b8]">Veteran</div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
            {(
              [
                ['all', 'All (12)'],
                ['progression', 'Story'],
                ['mastery', 'Stars'],
                ['veteran', 'Veteran'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  filter === key
                    ? 'border-[#e7be72] bg-[#2a1f0e] text-[#f7dca0]'
                    : 'border-white/10 bg-[#0e1523] text-[#aeb9c9] hover:border-[#d4a259]/45'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Trophy Grid */}
        <div className="mansion-scroll min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          <div className="grid gap-3 sm:grid-cols-2">
            {visible.map(({ ach, progress, unlocked }) => {
              const style = RARITY_STYLES[ach.rarity];
              const pct = Math.min(100, Math.round((progress.current / progress.target) * 100));

              return (
                <div
                  key={ach.id}
                  className={`flex flex-col justify-between rounded-xl border p-4 transition-all ${
                    unlocked
                      ? `${style.border} bg-gradient-to-b from-[#172133] to-[#0e1420] shadow-[0_6px_20px_rgba(0,0,0,0.45)]`
                      : 'border-white/10 bg-[#0c121e]/90 opacity-85'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                            unlocked
                              ? `${style.badge}`
                              : 'border-white/10 bg-[#121a28] text-[#6d7a90]'
                          }`}
                        >
                          {unlocked ? (
                            <Award className={`h-4 w-4 ${style.icon}`} />
                          ) : (
                            <Lock className="h-4 w-4" />
                          )}
                        </div>
                        <div>
                          <div className="font-display text-sm font-bold text-[#f7f0e2]">
                            {ach.title}
                          </div>
                          <span
                            className={`inline-block rounded border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider ${style.badge}`}
                          >
                            {ach.rarity}
                          </span>
                        </div>
                      </div>

                      {unlocked && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      )}
                    </div>

                    <p className="mt-2.5 text-xs leading-relaxed text-[#b5c0d1]">
                      {ach.description}
                    </p>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className={unlocked ? 'font-semibold text-emerald-300' : 'text-[#8e9bb0]'}>
                        {unlocked ? 'Unlocked' : 'Progress'}
                      </span>
                      <span className="font-mono-tabular text-[#cfd8e6]">
                        {progress.current}/{progress.target}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          unlocked ? 'bg-emerald-400' : 'bg-[#d4a259]'
                        }`}
                        style={{ width: `${unlocked ? 100 : pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
