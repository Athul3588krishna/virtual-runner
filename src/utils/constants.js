export const LANE_WIDTH = 3.2;
export const LANES = [-LANE_WIDTH, 0, LANE_WIDTH]; // index 0 = left, 1 = center, 2 = right
export const DEFAULT_LANE = 1;

export const PLAYER_CONFIG = {
  height: 1.8,
  radius: 0.45,
  slideHeight: 0.85,
  slideDuration: 0.72,
  jumpVelocity: 14.2,
  superJumpVelocity: 19.2,
  gravity: 34,
  laneSwitchSpeed: 14.5,
  hitInvulnDuration: 0.5,
};

export const SPEED_CONFIG = {
  base: 18,
  max: 44,
  acceleration: 0.35,
  boostMultiplier: 1.45,
};

export const WORLD_CONFIG = {
  chunkLength: 40,
  visibleChunksAhead: 6,
  visibleChunksBehind: 1,
  spawnZ: -155,
  despawnZ: 28,
  fogNear: 52,
  fogFar: 175,
};

export const POWERUP_TYPES = {
  magnet: {
    id: 'magnet',
    label: 'Coin Magnet',
    shortLabel: 'MAGNET',
    color: '#ff2e93',
    duration: 9,
    description: 'Attracts nearby coins across all lanes',
  },
  shield: {
    id: 'shield',
    label: 'Energy Shield',
    shortLabel: 'SHIELD',
    color: '#00f0ff',
    duration: 12,
    description: 'Absorbs one collision without ending your run',
  },
  multiplier: {
    id: 'multiplier',
    label: '2x Score',
    shortLabel: '2X SCORE',
    color: '#ffb800',
    duration: 10,
    description: 'Doubles all distance and coin points',
  },
  superJump: {
    id: 'superJump',
    label: 'Super Jump',
    shortLabel: 'SUPER JUMP',
    color: '#a855f7',
    duration: 9,
    description: 'Boosts jump height to clear trains easily',
  },
  speedBoost: {
    id: 'speedBoost',
    label: 'Turbo Boost',
    shortLabel: 'TURBO',
    color: '#00e676',
    duration: 6,
    description: 'High-speed surge with invulnerability to barriers',
  },
};

export const GESTURES = {
  IDLE: 'IDLE',
  LEAN_LEFT: 'LEAN_LEFT',
  LEAN_RIGHT: 'LEAN_RIGHT',
  JUMP: 'JUMP',
  SLIDE: 'SLIDE',
};

export const GESTURE_LABELS = {
  IDLE: 'HAND READY',
  LEAN_LEFT: 'LEFT LANE',
  LEAN_RIGHT: 'RIGHT LANE',
  JUMP: 'PALM → JUMP!',
  SLIDE: 'FIST → SLIDE!',
};

export const DEFAULT_SETTINGS = {
  muted: false,
  musicVolume: 0.35,
  sfxVolume: 0.65,
  showWebcamPreview: true,
  showSkeleton: true,
  mirrorWebcam: true,
  leanThreshold: 0.14, // lane zone sensitivity (distance from center)
  jumpWristMargin: 0.04,
  crouchRatioThreshold: 0.76,
  gestureCooldownMs: 360,
  smoothingFactor: 0.48,
  quality: 'high',
};

export const STORAGE_KEYS = {
  HIGH_SCORE: 'visionrunner3d_highscore_v1',
  SETTINGS: 'visionrunner3d_settings_v1',
  BEST_STATS: 'visionrunner3d_best_stats_v1',
};
