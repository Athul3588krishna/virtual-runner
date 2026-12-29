import { create } from 'zustand';
import {
  DEFAULT_LANE,
  DEFAULT_SETTINGS,
  GESTURES,
  SPEED_CONFIG,
  STORAGE_KEYS,
} from '../utils/constants';
import { soundManager } from '../utils/audio';

function loadHighScore() {
  try {
    const val = localStorage.getItem(STORAGE_KEYS.HIGH_SCORE);
    return val ? parseInt(val, 10) || 0 : 0;
  } catch {
    return 0;
  }
}

function saveHighScore(score) {
  try {
    localStorage.setItem(STORAGE_KEYS.HIGH_SCORE, String(Math.floor(score)));
  } catch {
    // ignore storage quota errors
  }
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

const initialSettings = loadSettings();
soundManager.setMuted(initialSettings.muted);
soundManager.setMusicVolume(initialSettings.musicVolume);
soundManager.setSfxVolume(initialSettings.sfxVolume);

export const useGameStore = create((set, get) => ({
  // UI Screen state: 'menu' | 'camera-setup' | 'how-to-play' | 'settings' | 'playing' | 'paused' | 'gameover'
  screen: 'menu',
  previousScreen: 'menu',
  runId: 0,

  // Gameplay metrics (updated at throttled rate for HUD, while live physics uses mutable refs)
  score: 0,
  highScore: loadHighScore(),
  coins: 0,
  distance: 0,
  speed: SPEED_CONFIG.base,
  lane: DEFAULT_LANE,
  playerAction: 'run', // 'run' | 'jump' | 'slide' | 'collide' | 'gameover'
  isNewBest: false,
  shieldFlash: 0,
  collisionFlash: 0,

  // Active power-ups: { [type]: remainingSeconds }
  activePowerUps: {},

  // Computer Vision state
  cameraStatus: 'idle', // 'idle' | 'requesting' | 'ready' | 'error'
  cameraError: null,
  modelStatus: 'idle', // 'idle' | 'loading' | 'ready' | 'error'
  modelError: null,
  bodyDetected: false,
  fullBodyVisible: false,
  trackingConfidence: 0,
  currentGesture: GESTURES.IDLE,
  lastTriggeredGesture: null,
  lastTriggeredTime: 0,
  gestureDebug: {
    leanOffset: 0,
    leftHandRaised: false,
    rightHandRaised: false,
    hipKneeRatio: 1,
    baselineRatio: 1,
  },

  // Persisted settings
  settings: initialSettings,

  // Actions — Navigation
  setScreen: (screen) =>
    set((state) => ({
      previousScreen: state.screen,
      screen,
    })),

  startGame: () => {
    soundManager.unlock();
    soundManager.startMusic();
    set((state) => ({
      screen: 'playing',
      runId: state.runId + 1,
      score: 0,
      coins: 0,
      distance: 0,
      speed: SPEED_CONFIG.base,
      lane: DEFAULT_LANE,
      playerAction: 'run',
      isNewBest: false,
      activePowerUps: {},
      shieldFlash: 0,
      collisionFlash: 0,
    }));
  },

  pauseGame: () => {
    if (get().screen !== 'playing') return;
    soundManager.pauseMusic();
    set({ screen: 'paused' });
  },

  resumeGame: () => {
    if (get().screen !== 'paused') return;
    soundManager.startMusic();
    set({ screen: 'playing' });
  },

  goToMenu: () => {
    soundManager.stopMusic();
    set({ screen: 'menu', playerAction: 'run', activePowerUps: {} });
  },

  triggerGameOver: (finalStats) => {
    soundManager.pauseMusic();
    soundManager.play('collision');
    setTimeout(() => soundManager.play('gameOver'), 220);

    const score = Math.floor(finalStats?.score ?? get().score);
    const coins = finalStats?.coins ?? get().coins;
    const distance = finalStats?.distance ?? get().distance;
    const prevBest = get().highScore;
    const isNewBest = score > prevBest;
    const newBest = isNewBest ? score : prevBest;

    if (isNewBest) {
      saveHighScore(newBest);
    }

    set({
      screen: 'gameover',
      playerAction: 'gameover',
      score,
      coins,
      distance,
      highScore: newBest,
      isNewBest,
      collisionFlash: Date.now(),
      activePowerUps: {},
    });
  },

  // Gameplay HUD sync
  syncRunStats: (stats) => set(stats),

  setLane: (lane) => set({ lane }),
  setPlayerAction: (playerAction) => set({ playerAction }),

  activatePowerUp: (type, duration) => {
    soundManager.play('powerup');
    set((state) => ({
      activePowerUps: {
        ...state.activePowerUps,
        [type]: duration,
      },
    }));
  },

  consumeShield: () => {
    soundManager.play('shield');
    set((state) => {
      const next = { ...state.activePowerUps };
      delete next.shield;
      return {
        activePowerUps: next,
        shieldFlash: Date.now(),
      };
    });
  },

  updatePowerUpTimers: (dt) => {
    const current = get().activePowerUps;
    const keys = Object.keys(current);
    if (keys.length === 0) return;

    let changed = false;
    const next = {};
    for (const k of keys) {
      const rem = current[k] - dt;
      if (rem > 0) {
        next[k] = rem;
        changed = true;
      } else {
        changed = true;
      }
    }
    if (changed) {
      set({ activePowerUps: next });
    }
  },

  // Vision state updates
  setCameraState: (cameraStatus, cameraError = null) =>
    set({ cameraStatus, cameraError }),

  setModelState: (modelStatus, modelError = null) =>
    set({ modelStatus, modelError }),

  setVisionMetrics: (metrics) => set(metrics),

  recordGestureTrigger: (gesture) =>
    set({
      lastTriggeredGesture: gesture,
      lastTriggeredTime: performance.now(),
    }),

  // Settings updates
  updateSettings: (partial) => {
    const next = { ...get().settings, ...partial };
    saveSettings(next);

    if ('muted' in partial) soundManager.setMuted(next.muted);
    if ('musicVolume' in partial) soundManager.setMusicVolume(next.musicVolume);
    if ('sfxVolume' in partial) soundManager.setSfxVolume(next.sfxVolume);

    set({ settings: next });
  },

  toggleMute: () => {
    const muted = !get().settings.muted;
    get().updateSettings({ muted });
  },

  toggleWebcamPreview: () => {
    const showWebcamPreview = !get().settings.showWebcamPreview;
    get().updateSettings({ showWebcamPreview });
  },

  resetHighScore: () => {
    saveHighScore(0);
    set({ highScore: 0 });
  },
}));
