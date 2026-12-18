/**
 * CrazyGames SDK v3 Adapter Module
 *
 * Integrates safely with window.CrazyGames.SDK when deployed on CrazyGames,
 * while remaining completely non-blocking and playable in local development,
 * itch.io, or standalone HTML5 hosting without faking SDK calls.
 */

interface CrazyGamesGameModule {
  gameplayStart: () => void;
  gameplayStop: () => void;
  sdkGameLoadingStart: () => void;
  sdkGameLoadingStop: () => void;
  happytime: () => void;
}

interface CrazyGamesAdModule {
  requestAd: (
    type: 'midgame' | 'rewarded',
    callbacks?: {
      adStarted?: () => void;
      adFinished?: () => void;
      adError?: (error: unknown) => void;
    },
  ) => void;
}

interface CrazyGamesSDKInstance {
  init?: () => Promise<void>;
  game?: CrazyGamesGameModule;
  ad?: CrazyGamesAdModule;
  environment?: string;
}

declare global {
  interface Window {
    CrazyGames?: {
      SDK?: CrazyGamesSDKInstance;
    };
  }
}

class CrazyGamesAdapter {
  private initialized = false;
  private gameplayActive = false;
  private loadingActive = false;

  private get sdk(): CrazyGamesSDKInstance | undefined {
    if (typeof window === 'undefined') return undefined;
    return window.CrazyGames?.SDK;
  }

  public isAvailable(): boolean {
    return Boolean(this.sdk);
  }

  public async init(): Promise<boolean> {
    if (this.initialized) return this.isAvailable();
    const sdk = this.sdk;
    if (!sdk) {
      this.initialized = true;
      return false;
    }

    try {
      if (typeof sdk.init === 'function') {
        await sdk.init();
      }
      this.initialized = true;
      return true;
    } catch {
      this.initialized = true;
      return false;
    }
  }

  public loadingStart(): void {
    const game = this.sdk?.game;
    if (!game || this.loadingActive) return;
    try {
      game.sdkGameLoadingStart();
      this.loadingActive = true;
    } catch {
      // Ignore host SDK errors to keep gameplay resilient
    }
  }

  public loadingStop(): void {
    const game = this.sdk?.game;
    if (!game || !this.loadingActive) return;
    try {
      game.sdkGameLoadingStop();
      this.loadingActive = false;
    } catch {
      // Ignore host SDK errors
    }
  }

  public gameplayStart(): void {
    const game = this.sdk?.game;
    if (!game || this.gameplayActive) return;
    try {
      game.gameplayStart();
      this.gameplayActive = true;
    } catch {
      // Ignore host SDK errors
    }
  }

  public gameplayStop(): void {
    const game = this.sdk?.game;
    if (!game || !this.gameplayActive) return;
    try {
      game.gameplayStop();
      this.gameplayActive = false;
    } catch {
      // Ignore host SDK errors
    }
  }

  public happytime(): void {
    const game = this.sdk?.game;
    if (!game) return;
    try {
      game.happytime();
    } catch {
      // Ignore host SDK errors
    }
  }

  public requestMidgameAd(onMute: (muted: boolean) => void, onDone: () => void): void {
    const ad = this.sdk?.ad;
    if (!ad) {
      onDone();
      return;
    }
    try {
      ad.requestAd('midgame', {
        adStarted: () => onMute(true),
        adFinished: () => {
          onMute(false);
          onDone();
        },
        adError: () => {
          onMute(false);
          onDone();
        },
      });
    } catch {
      onMute(false);
      onDone();
    }
  }

  public requestRewardedAd(onMute: (muted: boolean) => void, onReward: () => void): void {
    const ad = this.sdk?.ad;
    if (!ad) {
      onReward();
      return;
    }
    try {
      ad.requestAd('rewarded', {
        adStarted: () => onMute(true),
        adFinished: () => {
          onMute(false);
          onReward();
        },
        adError: () => {
          onMute(false);
          onReward();
        },
      });
    } catch {
      onMute(false);
      onReward();
    }
  }
}

export const crazyGames = new CrazyGamesAdapter();
