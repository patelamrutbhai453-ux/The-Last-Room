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
    return {
      ...parsed,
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

export function loadSettings(): GameSettings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<GameSettings>) };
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
