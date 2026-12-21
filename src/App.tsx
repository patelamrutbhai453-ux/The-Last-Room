import { useCallback, useEffect, useRef, useState } from 'react';
import { SoundEngine } from './audio/SoundEngine';
import { GameHUD } from './components/GameHUD';
import { InstructionsModal } from './components/InstructionsModal';
import { LevelArtwork } from './components/LevelArtwork';
import { MainMenu, type RecentCompletionSummary } from './components/MainMenu';
import {
  ClueReaderModal,
  CreditsModal,
  EndingScreen,
  InventoryCluesModal,
  LevelCompleteModal,
  PauseMenuModal,
  ReferenceGalleryModal,
  SettingsModal,
} from './components/Modals';
import { OpeningSplash } from './components/OpeningSplash';
import { PaymentCheckoutModal } from './components/PaymentCheckoutModal';
import { PuzzleModal } from './components/PuzzleModal';
import { QuickStartModal } from './components/QuickStartModal';
import { TrophiesModal } from './components/TrophiesModal';
import { evaluateUnlockedAchievements } from './data/achievements';
import { LEVEL_INSTRUCTIONS } from './data/instructions';
import {
  countLevel20PrereqsSolved,
  DIFFICULTY_TIERS,
  isLevel20Unlocked,
  LEVEL_ORDER,
  LEVELS,
} from './data/levels';
import { GameEngine } from './engine/GameEngine';
import { crazyGames } from './sdk/crazyGamesAdapter';
import { type CheckoutOrder, type CurrencyCode, isVerifiedReceipt } from './sdk/paymentGateway';
import {
  createFreshSave,
  loadSaveData,
  loadSettings,
  persistSaveData,
  persistSettings,
} from './storage/saveSystem';
import type {
  ClueEntry,
  CompassGuide,
  EndingId,
  GameSettings,
  InteractableTarget,
  LevelId,
  PlayStyle,
  PurchaseReceipt,
  PuzzleType,
  SaveData,
  ScreenMode,
  SubtitleLine,
} from './types/game';
import { computeLevelMastery, mergeLevelRecord } from './utils/mastery';

const REQUIRED_ITEM_LABELS: Record<string, string> = {
  item_l1_brass_key: 'Estate Brass Key',
  item_l3_brass_gear: 'Golden Escapement Gear',
  item_l4_catalyst: 'Emerald Catalyst Vial',
  item_l5_crystal: 'Resonance Crystal',
  item_l7_prism: 'Sun-Glass Prism',
  item_l8_tuning_fork: 'Brass Tuning Fork',
  item_l9_lens: 'Silver Focusing Lens',
  item_l10_star_chart: 'Brass Star Chart Disc',
  item_l11_cellar_key: 'Iron Cellar Key',
  item_l12_crypt_sigil: 'Obsidian Crypt Sigil',
  item_l13_pendulum_weight: 'Brass Pendulum Weight',
  item_l14_amber_phial: 'Amber Reagent Phial',
  item_l15_aqua_prism: 'Aqua Quartz Prism',
  item_l16_iron_clapper: 'Forged Iron Clapper',
  item_l17_obsidian_lens: 'Obsidian Focusing Lens',
  item_l18_astral_key: 'Astral Bronze Key',
  item_l19_master_cipher: 'Master Cipher Key',
  item_l20_sovereign_disc: 'Sovereign Star Disc',
};

function detectTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    window.matchMedia('(pointer: coarse)').matches
  );
}

export default function App() {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const soundRef = useRef<SoundEngine | null>(null);

  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [saveData, setSaveData] = useState<SaveData | null>(() => loadSaveData());
  const [screen, setScreen] = useState<ScreenMode>('menu');
  const [currentLevelId, setCurrentLevelId] = useState<LevelId>(() => {
    const existing = loadSaveData();
    return existing ? existing.currentLevel : 1;
  });
  const [loadingLevelId, setLoadingLevelId] = useState<LevelId | null>(null);

  const [activeTarget, setActiveTarget] = useState<InteractableTarget | null>(null);
  const [activePuzzle, setActivePuzzle] = useState<{
    type: PuzzleType;
    title: string;
    requiredItemId?: string;
  } | null>(null);
  const [modalView, setModalView] = useState<
    | null
    | 'inventory'
    | 'clues'
    | 'settings'
    | 'credits'
    | 'gallery'
    | 'instructions'
    | 'instructions_premium'
    | 'quick_start'
    | 'trophies'
  >(null);
  const [activeClue, setActiveClue] = useState<ClueEntry | null>(null);
  const [activeEnding, setActiveEnding] = useState<EndingId>('awakening');

  const [activeSubtitle, setActiveSubtitle] = useState<SubtitleLine | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [compassGuide, setCompassGuide] = useState<CompassGuide | null>(null);
  const [pointerLocked, setPointerLocked] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [hintIndex, setHintIndex] = useState(0);
  const [levelRunSeconds, setLevelRunSeconds] = useState(0);
  const [recentCompletion, setRecentCompletion] = useState<RecentCompletionSummary | null>(null);
  const [currency, setCurrency] = useState<CurrencyCode>('INR');
  const [pendingOrder, setPendingOrder] = useState<CheckoutOrder | null>(null);
  const [showOpening, setShowOpening] = useState(true);

  // Refs synced with latest React state so Three.js callbacks never go stale
  const saveRef = useRef<SaveData>(saveData ?? createFreshSave(1));
  const settingsRef = useRef<GameSettings>(settings);
  const screenRef = useRef<ScreenMode>(screen);
  const levelIdRef = useRef<LevelId>(currentLevelId);
  const levelRunSecondsRef = useRef(0);
  const hintsUsedInRunRef = useRef(0);
  const subtitleTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const lastVolumeRef = useRef<number>(settings.masterVolume > 0 ? settings.masterVolume : 0.75);

  useEffect(() => {
    if (saveData) saveRef.current = saveData;
  }, [saveData]);
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);
  useEffect(() => {
    screenRef.current = screen;
  }, [screen]);
  useEffect(() => {
    levelIdRef.current = currentLevelId;
  }, [currentLevelId]);
  useEffect(() => {
    levelRunSecondsRef.current = levelRunSeconds;
  }, [levelRunSeconds]);

  useEffect(() => {
    setIsTouchDevice(detectTouchDevice());
    void crazyGames.init();
  }, []);

  const showToast = useCallback((msg: string, ms = 3200) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, ms);
  }, []);

  const clearSubtitles = useCallback(() => {
    if (subtitleTimerRef.current !== null) {
      clearTimeout(subtitleTimerRef.current);
      subtitleTimerRef.current = null;
    }
    setActiveSubtitle(null);
  }, []);

  const playSubtitleSequence = useCallback((lines: SubtitleLine[]) => {
    if (!settingsRef.current.showSubtitles || lines.length === 0 || document.hidden) return;
    if (subtitleTimerRef.current !== null) clearTimeout(subtitleTimerRef.current);

    let idx = 0;
    const next = () => {
      if (document.hidden || screenRef.current !== 'playing') {
        setActiveSubtitle(null);
        subtitleTimerRef.current = null;
        return;
      }
      if (idx >= lines.length) {
        setActiveSubtitle(null);
        subtitleTimerRef.current = null;
        return;
      }
      const line = lines[idx++];
      setActiveSubtitle(line);
      soundRef.current?.playRadioStatic();
      subtitleTimerRef.current = window.setTimeout(next, line.durationMs);
    };
    next();
  }, []);

  const commitSave = useCallback(
    (updater: (prev: SaveData) => SaveData) => {
      setSaveData((prev) => {
        const base = prev ?? createFreshSave(levelIdRef.current);
        const draft = updater(base);
        const { allUnlockedIds, newlyUnlocked } = evaluateUnlockedAchievements(draft);
        const updated: SaveData = {
          ...draft,
          unlockedAchievements: allUnlockedIds,
        };
        saveRef.current = updated;
        persistSaveData(updated);
        engineRef.current?.setReadClueIds(updated.clues.map((c) => c.id));
        if (newlyUnlocked.length > 0) {
          const names = newlyUnlocked.map((a) => a.title).join(', ');
          showToast(`Trophy Unlocked: ${names}`, 4200);
        }
        return updated;
      });
    },
    [showToast],
  );

  const handleInteractRef = useRef<(target: InteractableTarget) => void>(() => {});
  const handleReachExitRef = useRef<(levelId: LevelId) => void>(() => {});
  const handlePauseRequestRef = useRef<() => void>(() => {});

  handleInteractRef.current = (target: InteractableTarget) => {
    const sound = soundRef.current;
    const engine = engineRef.current;
    if (!sound || !engine) return;

    if (target.type === 'pickup' && target.item) {
      sound.playPickup();
      const item = target.item;
      const clue = target.clue;
      commitSave((prev) => ({
        ...prev,
        inventory: prev.inventory.some((i) => i.id === item.id)
          ? prev.inventory
          : [...prev.inventory, item],
        clues:
          clue && !prev.clues.some((c) => c.id === clue.id)
            ? [...prev.clues, clue]
            : prev.clues,
      }));
      engine.removeInteractableById(target.id);
      if (clue) {
        clearSubtitles();
        engine.setActive(false);
        crazyGames.gameplayStop();
        setActiveClue(clue);
        showToast(`Collected: ${item.name}`);
      } else {
        showToast(`Collected: ${item.name}`);
      }
      return;
    }

    if (target.type === 'clue' && target.clue) {
      sound.playPickup();
      const clue = target.clue;
      commitSave((prev) => ({
        ...prev,
        clues: prev.clues.some((c) => c.id === clue.id)
          ? prev.clues
          : [...prev.clues, clue],
      }));
      clearSubtitles();
      engine.setActive(false);
      crazyGames.gameplayStop();
      setActiveClue(clue);
      return;
    }

    if (target.type === 'inspect' && target.inspectText) {
      sound.playClick();
      playSubtitleSequence([
        { speaker: target.label, text: target.inspectText, durationMs: 4400 },
      ]);
      return;
    }

    if (target.type === 'puzzle' && target.puzzleType) {
      const lvl = LEVELS[levelIdRef.current];
      const alreadySolved = saveRef.current.solvedLevels.includes(lvl.id);
      if (alreadySolved && lvl.id !== 6 && lvl.id !== 20) {
        showToast('Mechanism already unlocked — walk through the open exit.');
        return;
      }
      sound.playClick();
      clearSubtitles();
      engine.setActive(false);
      crazyGames.gameplayStop();
      setActivePuzzle({
        type: target.puzzleType,
        title: lvl.puzzleTitle,
        requiredItemId: target.requiredItemId,
      });
    }
  };

  handleReachExitRef.current = (levelId: LevelId) => {
    const engine = engineRef.current;
    if (!engine) return;
    clearSubtitles();
    soundRef.current?.stopAmbient();
    engine.setActive(false);
    crazyGames.gameplayStop();
    crazyGames.happytime();

    const nextId = levelId < 20 ? ((levelId + 1) as LevelId) : null;
    const lvl = LEVELS[levelId];
    const runSeconds = Math.max(1, levelRunSecondsRef.current);
    const runRecord = computeLevelMastery(
      runSeconds,
      hintsUsedInRunRef.current,
      lvl.tier,
      settingsRef.current.playStyle,
    );
    const prevRecord = saveRef.current.levelRecords?.[levelId];
    const { merged, isNewBestTime } = mergeLevelRecord(prevRecord, runRecord);

    commitSave((prev) => {
      const nextSolved = prev.solvedLevels.includes(levelId)
        ? prev.solvedLevels
        : [...prev.solvedLevels, levelId];
      const maxUnlock = isLevel20Unlocked(nextSolved) ? 20 : 19;
      const candidateNext = nextId ?? levelId;
      const safeCurrent = candidateNext === 20 && !isLevel20Unlocked(nextSolved) ? 19 : candidateNext;
      return {
        ...prev,
        currentLevel: safeCurrent as LevelId,
        solvedLevels: nextSolved,
        highestUnlockedLevel: Math.min(
          maxUnlock,
          Math.max(prev.highestUnlockedLevel, candidateNext),
        ) as LevelId,
        levelRecords: {
          ...(prev.levelRecords ?? {}),
          [levelId]: merged,
        },
      };
    });

    setRecentCompletion({
      completedId: levelId,
      nextId,
      runSeconds,
      stars: runRecord.stars,
      isNewBestTime,
      veteranCleared: runRecord.veteranCleared,
    });
    screenRef.current = 'menu';
    setScreen('menu');
  };

  handlePauseRequestRef.current = () => {
    if (screenRef.current === 'playing') {
      clearSubtitles();
      soundRef.current?.suspendForBackground();
      engineRef.current?.setActive(false);
      crazyGames.gameplayStop();
      screenRef.current = 'paused';
      setScreen('paused');
    }
  };

  // Mount Three.js engine once cleanly inside isolated canvas host
  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    const sound = new SoundEngine(settingsRef.current);
    soundRef.current = sound;

    const engine = new GameEngine(host, sound, settingsRef.current, {
      onTargetChange: (t) => setActiveTarget(t),
      onInteract: (t) => handleInteractRef.current(t),
      onReachExit: (id) => handleReachExitRef.current(id),
      onPointerLockChange: (locked) => setPointerLocked(locked),
      onPauseRequested: () => handlePauseRequestRef.current(),
      onCompassUpdate: (guide) => setCompassGuide(guide),
      onContextLost: () => setContextLost(true),
    });
    engineRef.current = engine;

    // Load Level 1 as live atmospheric backdrop behind the Main Menu
    engine.loadLevel(1, false, new Set());
    engine.setReadClueIds(saveRef.current.clues.map((c) => c.id));
    engine.setPremiumLanternBoost(Boolean(saveRef.current.isPremium));
    engine.setActive(false);

    return () => {
      if (subtitleTimerRef.current !== null) clearTimeout(subtitleTimerRef.current);
      if (toastTimerRef.current !== null) clearTimeout(toastTimerRef.current);
      crazyGames.gameplayStop();
      engine.dispose();
      sound.dispose();
      engineRef.current = null;
      soundRef.current = null;
    };
  }, []);

  // Immediately suspend all audio & radio transmissions when browser tab/app goes to background
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        clearSubtitles();
        soundRef.current?.suspendForBackground();
        engineRef.current?.setActive(false);
        crazyGames.gameplayStop();
      } else if (
        screenRef.current === 'playing' &&
        !activePuzzle &&
        !modalView &&
        !activeClue &&
        !pendingOrder
      ) {
        soundRef.current?.resumeFromBackground();
        engineRef.current?.setActive(true);
        crazyGames.gameplayStart();
      }
    };

    const handlePageHide = () => {
      clearSubtitles();
      soundRef.current?.suspendForBackground();
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', handlePageHide);
    window.addEventListener('blur', handlePageHide);
    window.addEventListener('focus', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', handlePageHide);
      window.removeEventListener('blur', handlePageHide);
      window.removeEventListener('focus', handleVisibility);
    };
  }, [clearSubtitles, activePuzzle, modalView, activeClue, pendingOrder]);

  // Midnight elapsed clock + per-level speedrun stopwatch while actively playing
  useEffect(() => {
    if (screen !== 'playing' || activePuzzle || modalView || activeClue || pendingOrder) return;
    const id = window.setInterval(() => {
      setLevelRunSeconds((s) => s + 1);
      commitSave((prev) => ({
        ...prev,
        elapsedSeconds: prev.elapsedSeconds + 1,
      }));
    }, 1000);
    return () => clearInterval(id);
  }, [screen, activePuzzle, modalView, activeClue, pendingOrder, commitSave]);

  const enterLevel = useCallback(
    (levelId: LevelId, freshState?: SaveData) => {
      const targetSave = freshState ?? saveRef.current;
      if (levelId === 20 && !isLevel20Unlocked(targetSave.solvedLevels)) {
        const cleared = countLevel20PrereqsSolved(targetSave.solvedLevels);
        soundRef.current?.playError();
        showToast(`Level 20 is locked! Clear Levels 1–19 first (${cleared}/19 completed).`, 4000);
        return;
      }
      const lvl = LEVELS[levelId];
      setLoadingLevelId(levelId);
      setRecentCompletion(null);
      screenRef.current = 'loading';
      setScreen('loading');
      setModalView(null);
      setActivePuzzle(null);
      setActiveClue(null);
      clearSubtitles();
      setHintIndex(0);
      setLevelRunSeconds(0);
      levelRunSecondsRef.current = 0;
      hintsUsedInRunRef.current = 0;
      crazyGames.loadingStart();

      window.setTimeout(() => {
        const collectedIds = new Set(targetSave.inventory.map((i) => i.id));
        const alreadySolved = targetSave.solvedLevels.includes(levelId);

        engineRef.current?.loadLevel(levelId, alreadySolved, collectedIds);
        setCurrentLevelId(levelId);
        commitSave((prev) => {
          const maxUnlock = isLevel20Unlocked(prev.solvedLevels) ? 20 : 19;
          return {
            ...prev,
            currentLevel: levelId,
            highestUnlockedLevel: Math.min(
              maxUnlock,
              Math.max(prev.highestUnlockedLevel, levelId),
            ) as LevelId,
          };
        });

        const shouldShowQuickStart =
          !targetSave.hasSeenQuickStart && settingsRef.current.playStyle === 'guided';

        soundRef.current?.resumeFromBackground();
        soundRef.current?.startAmbientForLevel(levelId);
        engineRef.current?.setActive(!shouldShowQuickStart);
        screenRef.current = 'playing';
        setScreen('playing');
        setLoadingLevelId(null);
        crazyGames.loadingStop();

        if (shouldShowQuickStart) {
          setModalView('quick_start');
        } else {
          crazyGames.gameplayStart();
          playSubtitleSequence(lvl.introLines);
        }
      }, 420);
    },
    [commitSave, clearSubtitles, playSubtitleSequence, showToast],
  );

  const handleNewGame = () => {
    soundRef.current?.unlock();
    const fresh = createFreshSave(1);
    // Keep previously discovered endings, mastery records, and paid purchases on New Game
    if (saveData?.endingsUnlocked?.length) {
      fresh.endingsUnlocked = [...saveData.endingsUnlocked];
    }
    if (saveData?.isPremium) {
      fresh.isPremium = true;
    }
    if (saveData?.unlockedSolutions?.length) {
      fresh.unlockedSolutions = [...saveData.unlockedSolutions];
    }
    if (saveData?.unlockedTiers?.length) {
      fresh.unlockedTiers = [...saveData.unlockedTiers];
    }
    if (saveData?.purchaseReceipts?.length) {
      fresh.purchaseReceipts = [...saveData.purchaseReceipts];
    }
    if (saveData?.levelRecords) {
      fresh.levelRecords = { ...saveData.levelRecords };
    }
    if (saveData?.hasSeenQuickStart) {
      fresh.hasSeenQuickStart = true;
    }
    if (saveData?.unlockedAchievements?.length) {
      fresh.unlockedAchievements = [...saveData.unlockedAchievements];
    }
    setSaveData(fresh);
    saveRef.current = fresh;
    persistSaveData(fresh);
    engineRef.current?.setReadClueIds([]);
    enterLevel(1, fresh);
  };

  const handleContinue = () => {
    soundRef.current?.unlock();
    const existing = saveData ?? createFreshSave(1);
    let targetLevel = existing.currentLevel;
    if (targetLevel === 20 && !isLevel20Unlocked(existing.solvedLevels)) {
      const nextUnsolved = LEVEL_ORDER.find(
        (id) => id < 20 && !existing.solvedLevels.includes(id),
      );
      targetLevel = nextUnsolved ?? 19;
    }
    enterLevel(targetLevel, existing);
  };

  const handleSelectLevel = (levelId: LevelId) => {
    soundRef.current?.unlock();
    const base = saveData ?? createFreshSave(levelId);
    if (levelId === 20 && !isLevel20Unlocked(base.solvedLevels)) {
      const cleared = countLevel20PrereqsSolved(base.solvedLevels);
      soundRef.current?.playError();
      showToast(`Level 20 is locked! Clear Levels 1–19 first (${cleared}/19 completed).`, 4000);
      return;
    }
    setSaveData(base);
    saveRef.current = base;
    enterLevel(levelId, base);
  };

  const handleSettingsChange = (next: GameSettings) => {
    setSettings(next);
    persistSettings(next);
    soundRef.current?.updateSettings(next);
    engineRef.current?.updateSettings(next);
  };

  const handlePuzzleSolve = (endingChoice?: EndingId) => {
    const lvl = LEVELS[currentLevelId];
    soundRef.current?.playUnlockSuccess();
    setActivePuzzle(null);

    commitSave((prev) => {
      const nextSolved = prev.solvedLevels.includes(lvl.id)
        ? prev.solvedLevels
        : [...prev.solvedLevels, lvl.id];
      const maxUnlock = isLevel20Unlocked(nextSolved) ? 20 : 19;
      const nextUnlocked = Math.min(
        maxUnlock,
        Math.max(prev.highestUnlockedLevel, lvl.id + 1),
      ) as LevelId;
      const nextEndings =
        endingChoice && !prev.endingsUnlocked.includes(endingChoice)
          ? [...prev.endingsUnlocked, endingChoice]
          : prev.endingsUnlocked;
      return {
        ...prev,
        solvedLevels: nextSolved,
        highestUnlockedLevel: nextUnlocked,
        endingsUnlocked: nextEndings,
      };
    });

    engineRef.current?.openCurrentLevelDoor();
    crazyGames.happytime();

    if ((lvl.id === 6 || lvl.id === 20) && endingChoice) {
      setActiveEnding(endingChoice);
      engineRef.current?.setActive(false);
      crazyGames.gameplayStop();
      window.setTimeout(() => {
        screenRef.current = 'ending';
        setScreen('ending');
      }, 900);
      return;
    }

    engineRef.current?.setActive(true);
    crazyGames.gameplayStart();
    showToast(`${lvl.title} unlocked! Walk through the open doorway to exit.`);
    playSubtitleSequence(lvl.completionLines);
  };

  const handleClosePuzzle = () => {
    setActivePuzzle(null);
    if (screen === 'playing') {
      engineRef.current?.setActive(true);
      crazyGames.gameplayStart();
    }
  };

  const handleChangePlayStyle = (playStyle: PlayStyle) => {
    soundRef.current?.playClick();
    handleSettingsChange({ ...settings, playStyle });
  };

  const handleOpenInGameModal = (
    view:
      | 'inventory'
      | 'clues'
      | 'settings'
      | 'credits'
      | 'gallery'
      | 'instructions'
      | 'instructions_premium'
      | 'quick_start'
      | 'trophies',
  ) => {
    soundRef.current?.playClick();
    clearSubtitles();
    if (screen === 'playing') {
      engineRef.current?.setActive(false);
      crazyGames.gameplayStop();
    }
    setModalView(view);
  };

  const handleCloseQuickStart = () => {
    const firstTime = !saveRef.current.hasSeenQuickStart;
    if (firstTime) {
      commitSave((prev) => ({ ...prev, hasSeenQuickStart: true }));
    }
    setModalView(null);
    if (screen === 'playing' && !activePuzzle) {
      engineRef.current?.setActive(true);
      crazyGames.gameplayStart();
      if (firstTime) {
        playSubtitleSequence(LEVELS[currentLevelId].introLines);
      }
    }
  };

  const handleRequestCheckout = (order: CheckoutOrder) => {
    soundRef.current?.playClick();
    setPendingOrder(order);
  };

  const handlePurchaseComplete = (receipt: PurchaseReceipt) => {
    if (!isVerifiedReceipt(receipt)) {
      soundRef.current?.playError();
      showToast('Payment verification required before unlocking.', 4000);
      return;
    }
    soundRef.current?.playUnlockSuccess();
    commitSave((prev) => {
      const nextIsPremium = prev.isPremium || receipt.sku === 'full_premium';
      const nextTiers =
        receipt.sku === 'tier_bundle' && receipt.tier
          ? prev.unlockedTiers?.includes(receipt.tier)
            ? prev.unlockedTiers
            : [...(prev.unlockedTiers ?? []), receipt.tier]
          : prev.unlockedTiers ?? [];
      const nextSolutions =
        receipt.sku === 'single_level' && receipt.levelId
          ? prev.unlockedSolutions?.includes(receipt.levelId)
            ? prev.unlockedSolutions
            : [...(prev.unlockedSolutions ?? []), receipt.levelId]
          : prev.unlockedSolutions ?? [];
      const nextReceipts = [receipt, ...(prev.purchaseReceipts ?? [])];

      return {
        ...prev,
        isPremium: nextIsPremium,
        unlockedTiers: nextTiers,
        unlockedSolutions: nextSolutions,
        purchaseReceipts: nextReceipts,
      };
    });

    if (receipt.sku === 'full_premium') {
      engineRef.current?.setPremiumLanternBoost(true);
    }
    showToast(`Payment confirmed (${receipt.amountDisplay}) · Receipt ${receipt.id}`);
  };

  const handleCloseInGameModal = () => {
    setModalView(null);
    if (screen === 'playing' && !activePuzzle) {
      engineRef.current?.setActive(true);
      crazyGames.gameplayStart();
    }
  };

  const handleRequestHint = useCallback(() => {
    if (settingsRef.current.playStyle === 'veteran') {
      showToast('Hints are disabled in Veteran Mode.');
      return;
    }
    const lvl = LEVELS[levelIdRef.current];
    const hint = lvl.hints[hintIndex % lvl.hints.length];
    setHintIndex((i) => i + 1);
    hintsUsedInRunRef.current += 1;
    soundRef.current?.playRadioStatic();
    playSubtitleSequence([
      {
        speaker: `Radio Hint (${(hintIndex % lvl.hints.length) + 1}/${lvl.hints.length})`,
        text: hint,
        durationMs: 6500,
      },
    ]);
  }, [hintIndex, playSubtitleSequence, showToast]);

  const handleToggleMute = useCallback(() => {
    const current = settingsRef.current;
    if (current.masterVolume > 0) {
      lastVolumeRef.current = current.masterVolume;
      const next = { ...current, masterVolume: 0 };
      setSettings(next);
      persistSettings(next);
      soundRef.current?.updateSettings(next);
      engineRef.current?.updateSettings(next);
      showToast('Audio muted', 1800);
    } else {
      const restored = lastVolumeRef.current > 0 ? lastVolumeRef.current : 0.75;
      const next = { ...current, masterVolume: restored };
      setSettings(next);
      persistSettings(next);
      soundRef.current?.updateSettings(next);
      soundRef.current?.unlock();
      engineRef.current?.updateSettings(next);
      showToast(`Audio on (${Math.round(restored * 100)}%)`, 1800);
    }
  }, [showToast]);

  // Desktop quick hotkeys (I = Items, J = Clues, H = Hint) — active only during live gameplay
  useEffect(() => {
    const onShortcutKey = (e: KeyboardEvent) => {
      if (
        e.repeat ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        screenRef.current !== 'playing' ||
        activePuzzle ||
        modalView ||
        activeClue ||
        pendingOrder
      ) {
        return;
      }
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')
      ) {
        return;
      }

      if (e.code === 'KeyI') {
        e.preventDefault();
        soundRef.current?.playClick();
        clearSubtitles();
        engineRef.current?.setActive(false);
        crazyGames.gameplayStop();
        setModalView('inventory');
      } else if (e.code === 'KeyJ') {
        e.preventDefault();
        soundRef.current?.playClick();
        clearSubtitles();
        engineRef.current?.setActive(false);
        crazyGames.gameplayStop();
        setModalView('clues');
      } else if (e.code === 'KeyH') {
        e.preventDefault();
        handleRequestHint();
      }
    };
    window.addEventListener('keydown', onShortcutKey);
    return () => window.removeEventListener('keydown', onShortcutKey);
  }, [activePuzzle, modalView, activeClue, pendingOrder, clearSubtitles, handleRequestHint]);

  const handleReturnToLevelSelect = () => {
    clearSubtitles();
    soundRef.current?.stopAmbient();
    engineRef.current?.setActive(false);
    crazyGames.gameplayStop();
    screenRef.current = 'menu';
    setScreen('menu');
  };

  const activeSave = saveData ?? createFreshSave(currentLevelId);
  const currentLevel = LEVELS[currentLevelId];
  const nextLevel = currentLevelId < 20 ? LEVELS[(currentLevelId + 1) as LevelId] : null;
  const isCurrentDoorOpen = activeSave.solvedLevels.includes(currentLevelId);
  const showTouchControls =
    settings.touchControlsMode === 'always' ||
    (settings.touchControlsMode === 'auto' && isTouchDevice);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#090d14]">
      {/* Isolated WebGL Canvas Host — never unmounted by React UI transitions */}
      <div ref={canvasHostRef} className="fixed inset-0 h-full w-full" />

      {contextLost && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#090d14] p-6 text-center">
          <h2 className="font-display text-2xl font-bold text-[#f3ebd8]">WebGL Context Interrupted</h2>
          <p className="mt-2 max-w-md text-sm text-[#9aa5b8]">
            Your browser temporarily paused 3D graphics rendering. Reload to resume from your saved progress.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-lg bg-[#d4a259] px-5 py-2.5 text-sm font-semibold text-[#090d14]"
          >
            Reload Game
          </button>
        </div>
      )}

      {/* Main Menu */}
      {screen === 'menu' && (
        <MainMenu
          saveData={saveData}
          currency={currency}
          playStyle={settings.playStyle}
          recentCompletion={recentCompletion}
          onChangePlayStyle={handleChangePlayStyle}
          onDismissCompletion={() => setRecentCompletion(null)}
          onNewGame={handleNewGame}
          onContinue={handleContinue}
          onOpenQuickStart={() => handleOpenInGameModal('quick_start')}
          onOpenTrophies={() => handleOpenInGameModal('trophies')}
          onOpenGallery={() => handleOpenInGameModal('gallery')}
          onOpenInstructions={() => handleOpenInGameModal('instructions')}
          onOpenPremium={() => handleOpenInGameModal('instructions_premium')}
          onOpenSettings={() => handleOpenInGameModal('settings')}
          onOpenCredits={() => handleOpenInGameModal('credits')}
          onSelectLevel={handleSelectLevel}
        />
      )}

      {/* Smooth Cinematic Opening Logo Animation (plays once on initial launch) */}
      {showOpening && (
        <OpeningSplash
          onUserInteract={() => soundRef.current?.unlock()}
          onFinish={() => setShowOpening(false)}
        />
      )}

      {/* Atmospheric Level Loading Overlay displaying level artwork */}
      {screen === 'loading' && loadingLevelId && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070a10] p-6">
          <div className="w-full max-w-lg overflow-hidden rounded-xl border border-[#d4a259]/35 bg-[#0c111b] shadow-2xl">
            <div className="aspect-[16/9] w-full overflow-hidden">
              <LevelArtwork level={LEVELS[loadingLevelId]} />
            </div>
            <div className="p-5 text-center">
              <div className="text-xs font-medium text-[#d4a259]">
                {DIFFICULTY_TIERS[LEVELS[loadingLevelId].tier].label} Task · Level{' '}
                {LEVELS[loadingLevelId].id}
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold text-[#f5efe2]">
                {LEVELS[loadingLevelId].title}
              </h2>
              <p className="mt-1 text-xs text-[#9aa5b8]">{LEVELS[loadingLevelId].taskSummary}</p>
            </div>
          </div>
        </div>
      )}

      {/* Active Gameplay HUD */}
      {screen === 'playing' && !activePuzzle && !modalView && !activeClue && !pendingOrder && (
        <GameHUD
          level={currentLevel}
          levelRunSeconds={levelRunSeconds}
          playStyle={settings.playStyle}
          compassGuide={compassGuide}
          target={activeTarget}
          activeSubtitle={settings.showSubtitles ? activeSubtitle : null}
          toastMessage={toastMessage}
          inventoryCount={activeSave.inventory.length}
          clueCount={activeSave.clues.length}
          showTouchControls={showTouchControls}
          isDoorOpen={isCurrentDoorOpen}
          pointerLocked={pointerLocked}
          isMuted={settings.masterVolume <= 0}
          onToggleMute={handleToggleMute}
          onMobileMove={(x, y) => engineRef.current?.setMobileMove(x, y)}
          onInteract={() => engineRef.current?.triggerInteract()}
          onOpenInventory={() => handleOpenInGameModal('inventory')}
          onOpenClues={() => handleOpenInGameModal('clues')}
          onRequestHint={handleRequestHint}
          onOpenQuickStart={() => handleOpenInGameModal('quick_start')}
          onOpenReference={() => handleOpenInGameModal('gallery')}
          onPause={() => handlePauseRequestRef.current()}
        />
      )}

      {/* Interactive Puzzle Modal */}
      {activePuzzle && (
        <PuzzleModal
          levelId={currentLevelId}
          puzzleType={activePuzzle.type}
          title={activePuzzle.title}
          hasRequiredItem={
            !activePuzzle.requiredItemId ||
            activeSave.inventory.some((i) => i.id === activePuzzle.requiredItemId)
          }
          requiredItemName={
            activePuzzle.requiredItemId
              ? REQUIRED_ITEM_LABELS[activePuzzle.requiredItemId]
              : undefined
          }
          canRevealSolution={
            Boolean(activeSave.isPremium) ||
            Boolean(activeSave.unlockedTiers?.includes(currentLevel.tier)) ||
            Boolean(activeSave.unlockedSolutions?.includes(currentLevelId))
          }
          solutionText={LEVEL_INSTRUCTIONS[currentLevelId].premiumSolution}
          onSolve={handlePuzzleSolve}
          onWrongAttempt={() => soundRef.current?.playError()}
          onDialClick={() => soundRef.current?.playClick()}
          onClose={handleClosePuzzle}
        />
      )}

      {/* Dedicated Inscription & Clue Reader Modal */}
      {activeClue && (
        <ClueReaderModal
          clue={activeClue}
          onClose={() => {
            soundRef.current?.playClick();
            setActiveClue(null);
            if (screen === 'playing') {
              soundRef.current?.resumeFromBackground();
              engineRef.current?.setActive(true);
              crazyGames.gameplayStart();
            }
          }}
        />
      )}

      {/* Pause Menu */}
      {screen === 'paused' && !modalView && (
        <PauseMenuModal
          level={currentLevel}
          onResume={() => {
            soundRef.current?.resumeFromBackground();
            soundRef.current?.playClick();
            setScreen('playing');
            engineRef.current?.setActive(true);
            crazyGames.gameplayStart();
          }}
          onRestartLevel={() => enterLevel(currentLevelId)}
          onSave={() => {
            persistSaveData(activeSave);
            soundRef.current?.playPickup();
            showToast('Progress saved to browser storage.');
          }}
          onOpenQuickStart={() => handleOpenInGameModal('quick_start')}
          onOpenInstructions={() => handleOpenInGameModal('instructions')}
          onOpenSettings={() => handleOpenInGameModal('settings')}
          onOpenGallery={() => handleOpenInGameModal('gallery')}
          onMainMenu={() => {
            clearSubtitles();
            soundRef.current?.stopAmbient();
            engineRef.current?.setActive(false);
            crazyGames.gameplayStop();
            setScreen('menu');
          }}
        />
      )}

      {/* Level Complete Screen (fallback) */}
      {screen === 'level_complete' && (
        <LevelCompleteModal
          completedLevel={currentLevel}
          nextLevel={nextLevel}
          onReturnToMenu={handleReturnToLevelSelect}
        />
      )}

      {/* Finale Multi-Ending Screen */}
      {screen === 'ending' && (
        <EndingScreen
          endingId={activeEnding}
          unlockedEndings={activeSave.endingsUnlocked}
          elapsedSeconds={activeSave.elapsedSeconds}
          onReplayFinalRoom={() => enterLevel(currentLevelId === 20 ? 20 : 6)}
          onMainMenu={() => {
            clearSubtitles();
            soundRef.current?.stopAmbient();
            screenRef.current = 'menu';
            setScreen('menu');
          }}
        />
      )}

      {/* Secondary Overlays (Inventory, Clues, Instructions & Premium, Settings, Gallery, Credits) */}
      {(modalView === 'inventory' || modalView === 'clues') && (
        <InventoryCluesModal
          initialTab={modalView}
          inventory={activeSave.inventory}
          clues={activeSave.clues}
          onClose={handleCloseInGameModal}
        />
      )}

      {modalView === 'quick_start' && (
        <QuickStartModal
          isTouchDevice={showTouchControls}
          playStyle={settings.playStyle}
          onChangePlayStyle={handleChangePlayStyle}
          onStart={handleCloseQuickStart}
        />
      )}

      {(modalView === 'instructions' || modalView === 'instructions_premium') && (
        <InstructionsModal
          initialView={modalView === 'instructions_premium' ? 'premium' : 'all'}
          currentLevelId={currentLevelId}
          solvedLevels={activeSave.solvedLevels}
          isPremium={Boolean(activeSave.isPremium)}
          unlockedTiers={activeSave.unlockedTiers ?? []}
          unlockedSolutions={activeSave.unlockedSolutions ?? []}
          purchaseReceipts={activeSave.purchaseReceipts ?? []}
          currency={currency}
          onCurrencyChange={setCurrency}
          onRequestCheckout={handleRequestCheckout}
          onSelectLevel={handleSelectLevel}
          onClose={handleCloseInGameModal}
        />
      )}

      {modalView === 'settings' && (
        <SettingsModal
          settings={settings}
          onChange={handleSettingsChange}
          onClose={handleCloseInGameModal}
        />
      )}

      {modalView === 'gallery' && (
        <ReferenceGalleryModal
          currentLevelId={currentLevelId}
          solvedLevels={activeSave.solvedLevels}
          onSelectLevel={handleSelectLevel}
          onClose={handleCloseInGameModal}
        />
      )}

      {modalView === 'trophies' && (
        <TrophiesModal saveData={activeSave} onClose={handleCloseInGameModal} />
      )}

      {modalView === 'credits' && <CreditsModal onClose={handleCloseInGameModal} />}

      {/* Paid Checkout Dialog (UPI / Card / Wallet) */}
      {pendingOrder && (
        <PaymentCheckoutModal
          order={pendingOrder}
          currency={currency}
          onCurrencyChange={setCurrency}
          onComplete={handlePurchaseComplete}
          onClose={() => setPendingOrder(null)}
        />
      )}
    </div>
  );
}
