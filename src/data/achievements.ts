import { DIFFICULTY_TIERS } from './levels';
import type { SaveData } from '../types/game';
import { countTotalStars, countVeteranClears } from '../utils/mastery';

export type TrophyRarity = 'bronze' | 'silver' | 'gold' | 'mythic';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  rarity: TrophyRarity;
  category: 'progression' | 'mastery' | 'veteran';
  getProgress: (save: SaveData) => { current: number; target: number };
}

function tierSolvedCount(save: SaveData, tier: keyof typeof DIFFICULTY_TIERS): number {
  const ids = DIFFICULTY_TIERS[tier].levelIds;
  return ids.filter((id) => save.solvedLevels.includes(id)).length;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_escape',
    title: 'First Awakening',
    description: 'Escape your very first chamber in Blackwood Mansion.',
    rarity: 'bronze',
    category: 'progression',
    getProgress: (s) => ({ current: Math.min(1, s.solvedLevels.length), target: 1 }),
  },
  {
    id: 'tier_beginner',
    title: 'Beginner Graduate',
    description: 'Complete both Beginner chambers (Levels 1–2).',
    rarity: 'bronze',
    category: 'progression',
    getProgress: (s) => ({ current: tierSolvedCount(s, 'beginner'), target: 2 }),
  },
  {
    id: 'tier_easy',
    title: 'Keeper of Clocks',
    description: 'Complete all 3 Easy chambers (Levels 3–5).',
    rarity: 'silver',
    category: 'progression',
    getProgress: (s) => ({ current: tierSolvedCount(s, 'easy'), target: 3 }),
  },
  {
    id: 'tier_medium',
    title: 'Master of Mechanisms',
    description: 'Complete all 4 Medium chambers (Levels 6–9).',
    rarity: 'silver',
    category: 'progression',
    getProgress: (s) => ({ current: tierSolvedCount(s, 'medium'), target: 4 }),
  },
  {
    id: 'tier_hard',
    title: 'Shadow Navigator',
    description: 'Complete all 5 Hard chambers (Levels 10–14).',
    rarity: 'gold',
    category: 'progression',
    getProgress: (s) => ({ current: tierSolvedCount(s, 'hard'), target: 5 }),
  },
  {
    id: 'tier_expert',
    title: 'Sovereign of All 20',
    description: 'Conquer all 6 Expert chambers (Levels 15–20).',
    rarity: 'mythic',
    category: 'progression',
    getProgress: (s) => ({ current: tierSolvedCount(s, 'expert'), target: 6 }),
  },
  {
    id: 'three_star_sleuth',
    title: 'Master Detective',
    description: 'Earn a ★★★ 3-Star mastery rank on any chamber.',
    rarity: 'silver',
    category: 'mastery',
    getProgress: (s) => {
      const count = Object.values(s.levelRecords ?? {}).filter((r) => r && r.stars === 3).length;
      return { current: Math.min(1, count), target: 1 };
    },
  },
  {
    id: 'star_collector_15',
    title: 'Lantern Collector',
    description: 'Collect 15 Stars across the mansion.',
    rarity: 'silver',
    category: 'mastery',
    getProgress: (s) => ({ current: Math.min(15, countTotalStars(s.levelRecords)), target: 15 }),
  },
  {
    id: 'star_collector_45',
    title: 'Constellation Sovereign',
    description: 'Collect 45 Stars across all 20 chambers.',
    rarity: 'mythic',
    category: 'mastery',
    getProgress: (s) => ({ current: Math.min(45, countTotalStars(s.levelRecords)), target: 45 }),
  },
  {
    id: 'speed_demon',
    title: 'Midnight Speedrunner',
    description: 'Escape any chamber in under 60 seconds.',
    rarity: 'gold',
    category: 'veteran',
    getProgress: (s) => {
      const fast = Object.values(s.levelRecords ?? {}).some((r) => r && r.bestSeconds <= 60);
      return { current: fast ? 1 : 0, target: 1 };
    },
  },
  {
    id: 'veteran_first',
    title: 'True Veteran',
    description: 'Clear any chamber in Veteran Mode (No Hints, No Compass).',
    rarity: 'gold',
    category: 'veteran',
    getProgress: (s) => ({ current: Math.min(1, countVeteranClears(s.levelRecords)), target: 1 }),
  },
  {
    id: 'all_endings',
    title: 'Truth Seeker',
    description: 'Discover all 3 secret Finale Endings.',
    rarity: 'mythic',
    category: 'veteran',
    getProgress: (s) => ({ current: Math.min(3, s.endingsUnlocked.length), target: 3 }),
  },
];

export function evaluateUnlockedAchievements(save: SaveData): {
  allUnlockedIds: string[];
  newlyUnlocked: AchievementDef[];
} {
  const prevSet = new Set(save.unlockedAchievements ?? []);
  const allSet = new Set(prevSet);
  const newlyUnlocked: AchievementDef[] = [];

  for (const ach of ACHIEVEMENTS) {
    const { current, target } = ach.getProgress(save);
    if (current >= target) {
      if (!prevSet.has(ach.id)) {
        newlyUnlocked.push(ach);
      }
      allSet.add(ach.id);
    }
  }

  return {
    allUnlockedIds: Array.from(allSet),
    newlyUnlocked,
  };
}
