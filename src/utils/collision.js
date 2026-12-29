import { LANES, PLAYER_CONFIG } from './constants';

/**
 * Computes the player's axis-aligned bounding box in world space.
 */
export function getPlayerBox(x, y, isSliding) {
  const height = isSliding ? PLAYER_CONFIG.slideHeight : PLAYER_CONFIG.height;
  const halfW = PLAYER_CONFIG.radius * 0.78;
  const halfD = 0.38;
  return {
    minX: x - halfW,
    maxX: x + halfW,
    minY: y,
    maxY: y + height,
    minZ: -halfD,
    maxZ: halfD,
  };
}

export function boxesIntersect(a, b) {
  return (
    a.minX <= b.maxX &&
    a.maxX >= b.minX &&
    a.minY <= b.maxY &&
    a.maxY >= b.minY &&
    a.minZ <= b.maxZ &&
    a.maxZ >= b.minZ
  );
}

/**
 * Returns obstacle AABB for trains, low barriers, and high overhead barriers.
 */
export function getObstacleBox(obs) {
  const laneX = LANES[obs.lane];

  if (obs.type === 'train') {
    const halfW = 1.16;
    const halfL = obs.length * 0.5;
    return {
      minX: laneX - halfW,
      maxX: laneX + halfW,
      minY: 0,
      maxY: 3.15,
      minZ: obs.z - halfL,
      maxZ: obs.z + halfL,
    };
  }

  if (obs.type === 'low') {
    // Low barrier — player must JUMP over it
    return {
      minX: laneX - 1.12,
      maxX: laneX + 1.12,
      minY: 0,
      maxY: 1.15,
      minZ: obs.z - 0.36,
      maxZ: obs.z + 0.36,
    };
  }

  if (obs.type === 'high') {
    // Overhead beam — player must SLIDE under it (bottom clearance = 1.18m)
    return {
      minX: laneX - 1.18,
      maxX: laneX + 1.18,
      minY: 1.18,
      maxY: 3.45,
      minZ: obs.z - 0.36,
      maxZ: obs.z + 0.36,
    };
  }

  return null;
}

export function getDistanceSq(ax, ay, az, bx, by, bz) {
  const dx = ax - bx;
  const dy = ay - by;
  const dz = az - bz;
  return dx * dx + dy * dy + dz * dz;
}
