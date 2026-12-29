import { WORLD_CONFIG } from './constants';

let entityIdCounter = 1;
const nextId = (prefix) => `${prefix}_${entityIdCounter++}`;

const POWERUP_LIST = ['magnet', 'shield', 'multiplier', 'superJump', 'speedBoost'];

const TRAIN_THEMES = [
  { body: '#1e3a8a', stripe: '#00f0ff', accent: '#facc15' },
  { body: '#9f1239', stripe: '#ff70a6', accent: '#fef08a' },
  { body: '#065f46', stripe: '#00e676', accent: '#6ee7b7' },
  { body: '#4c1d95', stripe: '#c084fc', accent: '#38bdf8' },
];

/**
 * Generates a fair, guaranteed-passable wave of obstacles, trains, coins, and optional power-up.
 * At least one lane is always navigable without an impossible wall.
 */
export function generateWave(zStart, difficulty = 0, spawnPowerUp = false) {
  const obstacles = [];
  const coins = [];
  const powerUps = [];

  // Always reserve at least one open or jump/slide-able lane
  const safeLane = Math.floor(Math.random() * 3);
  const otherLanes = [0, 1, 2].filter((l) => l !== safeLane);

  const roll = Math.random();

  if (roll < 0.34) {
    // Pattern 1: One or two moving/parked trains + coin line in safe lane
    const trainLane = otherLanes[Math.floor(Math.random() * otherLanes.length)];
    const isMoving = Math.random() < 0.55 + difficulty * 0.25;
    const length = 14 + Math.floor(Math.random() * 2) * 5;
    const theme = TRAIN_THEMES[Math.floor(Math.random() * TRAIN_THEMES.length)];

    obstacles.push({
      id: nextId('train'),
      type: 'train',
      lane: trainLane,
      z: zStart - length * 0.5,
      length,
      speed: isMoving ? 10 + Math.random() * 8 : 0,
      theme,
    });

    // Optional second obstacle on the remaining non-safe lane
    if (Math.random() < 0.55) {
      const remLane = otherLanes.find((l) => l !== trainLane);
      obstacles.push({
        id: nextId('obs'),
        type: Math.random() < 0.55 ? 'low' : 'high',
        lane: remLane,
        z: zStart - 6,
      });
    }

    // Guide coins along safe lane
    for (let i = 0; i < 5; i += 1) {
      coins.push({
        id: nextId('coin'),
        lane: safeLane,
        z: zStart - i * 3.1,
        y: 1.05,
        collected: false,
      });
    }
  } else if (roll < 0.68) {
    // Pattern 2: Barrier combo (low + high across lanes)
    obstacles.push({
      id: nextId('obs'),
      type: 'low',
      lane: otherLanes[0],
      z: zStart,
    });
    if (Math.random() < 0.72) {
      obstacles.push({
        id: nextId('obs'),
        type: 'high',
        lane: otherLanes[1],
        z: zStart,
      });
    }
    // Safe lane might have an easy jump-over low barrier at higher difficulty
    if (difficulty > 0.3 && Math.random() < 0.35) {
      obstacles.push({
        id: nextId('obs'),
        type: 'low',
        lane: safeLane,
        z: zStart - 2,
      });
      // Arc of coins over the low barrier
      for (let i = -2; i <= 2; i += 1) {
        const arc = Math.cos((i / 2) * (Math.PI / 2)) * 1.6;
        coins.push({
          id: nextId('coin'),
          lane: safeLane,
          z: zStart - 2 - i * 2.1,
          y: 1.05 + arc,
          collected: false,
        });
      }
    } else {
      for (let i = 0; i < 4; i += 1) {
        coins.push({
          id: nextId('coin'),
          lane: safeLane,
          z: zStart + 4 - i * 3.0,
          y: 1.05,
          collected: false,
        });
      }
    }
  } else {
    // Pattern 3: Slalom high & low gates with coin rewards
    const firstLane = Math.floor(Math.random() * 3);
    obstacles.push({
      id: nextId('obs'),
      type: Math.random() < 0.5 ? 'low' : 'high',
      lane: firstLane,
      z: zStart,
    });

    const secondLane = (firstLane + 1 + Math.floor(Math.random() * 2)) % 3;
    const isTrain = Math.random() < 0.45;
    if (isTrain) {
      const theme = TRAIN_THEMES[Math.floor(Math.random() * TRAIN_THEMES.length)];
      obstacles.push({
        id: nextId('train'),
        type: 'train',
        lane: secondLane,
        z: zStart - 16,
        length: 14,
        speed: 8 + Math.random() * 6,
        theme,
      });
    } else {
      obstacles.push({
        id: nextId('obs'),
        type: Math.random() < 0.5 ? 'low' : 'high',
        lane: secondLane,
        z: zStart - 10,
      });
    }

    const coinLane = [0, 1, 2].find((l) => l !== firstLane && l !== secondLane) ?? safeLane;
    for (let i = 0; i < 5; i += 1) {
      coins.push({
        id: nextId('coin'),
        lane: coinLane,
        z: zStart + 2 - i * 3.2,
        y: 1.05,
        collected: false,
      });
    }
  }

  if (spawnPowerUp) {
    const type = POWERUP_LIST[Math.floor(Math.random() * POWERUP_LIST.length)];
    powerUps.push({
      id: nextId('pwr'),
      type,
      lane: safeLane,
      z: zStart - 9,
      y: 1.45,
      collected: false,
    });
  }

  return { obstacles, coins, powerUps };
}

export function getWaveSpacing(speed) {
  return Math.max(24, Math.min(36, 22 + speed * 0.34));
}

export function getInitialSpawnZ() {
  return WORLD_CONFIG.spawnZ;
}
