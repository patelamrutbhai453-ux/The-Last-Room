import type { DifficultyTier, LevelId, LevelRecord, PlayStyle } from '../types/game';

export const TIER_PAR_SECONDS: Record<DifficultyTier, number> = {
  beginner: 90,
  easy: 120,
  medium: 150,
  hard: 180,
  expert: 210,
};

export function getParTimeSeconds(tier: DifficultyTier): number {
  return TIER_PAR_SECONDS[tier];
}

export function formatRunTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function computeLevelMastery(
  runSeconds: number,
  hintsUsed: number,
  tier: DifficultyTier,
  playStyle: PlayStyle,
): LevelRecord {
  const par = getParTimeSeconds(tier);
  const noHints = hintsUsed === 0;
  const underPar = runSeconds <= par;
  const veteranCleared = playStyle === 'veteran';

  let stars: 1 | 2 | 3 = 1;
  if (noHints && (underPar || veteranCleared)) {
    stars = 3;
  } else if (noHints || underPar) {
    stars = 2;
  }

  return {
    bestSeconds: Math.max(1, Math.floor(runSeconds)),
    stars,
    noHints,
    veteranCleared,
  };
}

export function mergeLevelRecord(
  prev: LevelRecord | undefined,
  next: LevelRecord,
): { merged: LevelRecord; isNewBestTime: boolean } {
  if (!prev) {
    return { merged: next, isNewBestTime: true };
  }
  const isNewBestTime = next.bestSeconds < prev.bestSeconds;
  return {
    isNewBestTime,
    merged: {
      bestSeconds: Math.min(prev.bestSeconds, next.bestSeconds),
      stars: Math.max(prev.stars, next.stars) as 1 | 2 | 3,
      noHints: prev.noHints || next.noHints,
      veteranCleared: prev.veteranCleared || next.veteranCleared,
    },
  };
}

export function countTotalStars(records?: Partial<Record<LevelId, LevelRecord>>): number {
  if (!records) return 0;
  return Object.values(records).reduce((sum, r) => sum + (r?.stars ?? 0), 0);
}

export function countVeteranClears(records?: Partial<Record<LevelId, LevelRecord>>): number {
  if (!records) return 0;
  return Object.values(records).filter((r) => r?.veteranCleared).length;
}
