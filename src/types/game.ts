export type LevelId =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18
  | 19
  | 20;

export type DifficultyTier = 'beginner' | 'easy' | 'medium' | 'hard' | 'expert';

export interface TierConfig {
  id: DifficultyTier;
  label: string;
  tagline: string;
  description: string;
  accentHex: string;
  badgeBgClass: string;
  borderClass: string;
  textClass: string;
  levelIds: LevelId[];
}

export type ScreenMode =
  | 'menu'
  | 'loading'
  | 'playing'
  | 'paused'
  | 'level_complete'
  | 'ending';

export type PuzzleType =
  | 'combination_lock'
  | 'zodiac_vault'
  | 'clock_calibration'
  | 'lab_reagents'
  | 'stargate_runes'
  | 'final_sigils'
  | 'conservatory_prism'
  | 'belfry_chimes'
  | 'mirror_angles'
  | 'orrery_alignment';

export type IllustrationKey =
  | 'conservatory'
  | 'belfry'
  | 'mirrors'
  | 'observatory'
  | 'cellar'
  | 'crypt'
  | 'clockwork'
  | 'apothecary'
  | 'catacombs'
  | 'storm_belfry'
  | 'obsidian_mirrors'
  | 'astral_sanctum'
  | 'shadow_vault'
  | 'midnight_throne';

export type EndingId = 'awakening' | 'keepers_pact' | 'shatter_loop';

export interface InventoryItem {
  id: string;
  name: string;
  description: string;
  levelId: LevelId;
  icon: 'key' | 'note' | 'gear' | 'vial' | 'crystal' | 'medallion' | 'radio';
}

export interface ClueEntry {
  id: string;
  title: string;
  levelId: LevelId;
  excerpt: string;
  body: string;
}

export interface SubtitleLine {
  speaker: string;
  text: string;
  durationMs: number;
}

export interface LevelConfig {
  id: LevelId;
  roman: string;
  tier: DifficultyTier;
  taskSummary: string;
  title: string;
  subtitle: string;
  referenceImage?: string;
  illustrationKey?: IllustrationKey;
  atmosphereNotes: string;
  puzzleType: PuzzleType;
  puzzleTitle: string;
  objective: string;
  hints: string[];
  introLines: SubtitleLine[];
  completionLines: SubtitleLine[];
}

export type PlayStyle = 'guided' | 'veteran';

export interface LevelRecord {
  bestSeconds: number;
  stars: 1 | 2 | 3;
  noHints: boolean;
  veteranCleared: boolean;
}

export interface GameSettings {
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  mouseSensitivity: number;
  quality: 'low' | 'medium' | 'high';
  showSubtitles: boolean;
  touchControlsMode: 'auto' | 'always' | 'off';
  playStyle: PlayStyle;
}

export interface PurchaseReceipt {
  id: string;
  sku: 'single_level' | 'tier_bundle' | 'full_premium';
  title: string;
  amountDisplay: string;
  method: 'upi' | 'card' | 'wallet' | 'razorpay';
  levelId?: LevelId;
  tier?: DifficultyTier;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  verified?: boolean;
  paidAt: number;
}

export interface SaveData {
  version: number;
  currentLevel: LevelId;
  highestUnlockedLevel: LevelId;
  inventory: InventoryItem[];
  clues: ClueEntry[];
  solvedLevels: LevelId[];
  elapsedSeconds: number;
  endingsUnlocked: EndingId[];
  isPremium?: boolean;
  unlockedSolutions?: LevelId[];
  unlockedTiers?: DifficultyTier[];
  purchaseReceipts?: PurchaseReceipt[];
  levelRecords?: Partial<Record<LevelId, LevelRecord>>;
  hasSeenQuickStart?: boolean;
  unlockedAchievements?: string[];
  updatedAt: number;
}

export interface CompassGuide {
  label: string;
  angleDeg: number;
  distanceMeters: number;
  isExit: boolean;
}

export interface InteractableTarget {
  id: string;
  label: string;
  actionHint: string;
  type: 'pickup' | 'clue' | 'puzzle' | 'door' | 'inspect' | 'guardian';
  requiredItemId?: string;
  puzzleType?: PuzzleType;
  clue?: ClueEntry;
  item?: InventoryItem;
  inspectText?: string;
}

export interface EndingInfo {
  id: EndingId;
  title: string;
  subtitle: string;
  narration: string[];
  epilogue: string;
}
