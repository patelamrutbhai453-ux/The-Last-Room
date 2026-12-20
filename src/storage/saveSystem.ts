import { isLevel20Unlocked } from '../data/levels';
import type { GameSettings, LevelId, SaveData } from '../types/game';

const SAVE_KEY = 'the_last_room_save_v1';
const SETTINGS_KEY = 'the_last_room_settings_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  masterVolume: 0.75,
  musicVolume: 0.55,
  sfxVolume: 0.85,
  mouseSensitivity: 1.0,
  quality: 'high',
  showSubtitles: true,
  touchControlsMode: 'auto',
  playStyle: 'guided',
};

export function createFreshSave(startLevel: LevelId = 1): SaveData {
  return {
    version: 1,
    currentLevel: startLevel,
    highestUnlockedLevel: startLevel,
    inventory: [],
    clues: [],
    solvedLevels: [],
    elapsedSeconds: 0,
    endingsUnlocked: [],
    isPremium: false,
    unlockedSolutions: [],
    unlockedTiers: [],
    purchaseReceipts: [],
    levelRecords: {},
    hasSeenQuickStart: false,
    unlockedAchievements: [],
    updatedAt: Date.now(),
  };
}

export function loadSaveData(): SaveData | null {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SaveData;
    if (!parsed || typeof parsed.currentLevel !== 'number') return null;
    const solvedLevels = Array.isArray(parsed.solvedLevels) ? parsed.solvedLevels : [];
    const lv20Open = isLevel20Unlocked(solvedLevels);
    const safeCurrentLevel = (
      parsed.currentLevel === 20 && !lv20Open ? 19 : Math.min(20, Math.max(1, parsed.currentLevel))
    ) as LevelId;
    const safeHighest = (
      !lv20Open ? Math.min(19, Math.max(1, parsed.highestUnlockedLevel || 1)) : Math.min(20, Math.max(1, parsed.highestUnlockedLevel || 20))
    ) as LevelId;
    return {
      ...parsed,
      currentLevel: safeCurrentLevel,
      highestUnlockedLevel: safeHighest,
      solvedLevels,
      isPremium: Boolean(parsed.isPremium),
      unlockedSolutions: Array.isArray(parsed.unlockedSolutions) ? parsed.unlockedSolutions : [],
      unlockedTiers: Array.isArray(parsed.unlockedTiers) ? parsed.unlockedTiers : [],
      purchaseReceipts: Array.isArray(parsed.purchaseReceipts) ? parsed.purchaseReceipts : [],
      levelRecords:
        parsed.levelRecords && typeof parsed.levelRecords === 'object' ? parsed.levelRecords : {},
      hasSeenQuickStart: Boolean(parsed.hasSeenQuickStart),
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
    };
  } catch {
    return null;
  }
}

export function persistSaveData(data: SaveData): void {
  try {
    window.localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        ...data,
        updatedAt: Date.now(),
      }),
    );
  } catch {
    // Ignore storage quota errors in restricted iframes
  }
}

export function clearSaveData(): void {
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? val : fallback;
  return Math.min(max, Math.max(min, n));
}

export function loadSettings(): GameSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    const quality =
      parsed.quality === 'low' || parsed.quality === 'medium' || parsed.quality === 'high'
        ? parsed.quality
        : DEFAULT_SETTINGS.quality;
    const touchControlsMode =
      parsed.touchControlsMode === 'auto' ||
      parsed.touchControlsMode === 'always' ||
      parsed.touchControlsMode === 'off'
        ? parsed.touchControlsMode
        : DEFAULT_SETTINGS.touchControlsMode;
    const playStyle =
      parsed.playStyle === 'guided' || parsed.playStyle === 'veteran'
        ? parsed.playStyle
        : DEFAULT_SETTINGS.playStyle;
    return {
      masterVolume: clampNum(parsed.masterVolume, 0, 1, DEFAULT_SETTINGS.masterVolume),
      musicVolume: clampNum(parsed.musicVolume, 0, 1, DEFAULT_SETTINGS.musicVolume),
      sfxVolume: clampNum(parsed.sfxVolume, 0, 1, DEFAULT_SETTINGS.sfxVolume),
      mouseSensitivity: clampNum(
        parsed.mouseSensitivity,
        0.4,
        2.2,
        DEFAULT_SETTINGS.mouseSensitivity,
      ),
      quality,
      showSubtitles:
        typeof parsed.showSubtitles === 'boolean'
          ? parsed.showSubtitles
          : DEFAULT_SETTINGS.showSubtitles,
      touchControlsMode,
      playStyle,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function persistSettings(settings: GameSettings): void {
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}
