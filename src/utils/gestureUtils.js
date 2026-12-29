/**
 * MediaPipe Hand Landmarker indices (21-landmark hand topology).
 */
export const HAND = {
  WRIST: 0,
  THUMB_CMC: 1,
  THUMB_MCP: 2,
  THUMB_IP: 3,
  THUMB_TIP: 4,
  INDEX_MCP: 5,
  INDEX_PIP: 6,
  INDEX_DIP: 7,
  INDEX_TIP: 8,
  MIDDLE_MCP: 9,
  MIDDLE_PIP: 10,
  MIDDLE_DIP: 11,
  MIDDLE_TIP: 12,
  RING_MCP: 13,
  RING_PIP: 14,
  RING_DIP: 15,
  RING_TIP: 16,
  PINKY_MCP: 17,
  PINKY_PIP: 18,
  PINKY_DIP: 19,
  PINKY_TIP: 20,
};

export const SKELETON_CONNECTIONS = [
  // Thumb
  [HAND.WRIST, HAND.THUMB_CMC],
  [HAND.THUMB_CMC, HAND.THUMB_MCP],
  [HAND.THUMB_MCP, HAND.THUMB_IP],
  [HAND.THUMB_IP, HAND.THUMB_TIP],
  // Index
  [HAND.WRIST, HAND.INDEX_MCP],
  [HAND.INDEX_MCP, HAND.INDEX_PIP],
  [HAND.INDEX_PIP, HAND.INDEX_DIP],
  [HAND.INDEX_DIP, HAND.INDEX_TIP],
  // Middle
  [HAND.WRIST, HAND.MIDDLE_MCP],
  [HAND.MIDDLE_MCP, HAND.MIDDLE_PIP],
  [HAND.MIDDLE_PIP, HAND.MIDDLE_DIP],
  [HAND.MIDDLE_DIP, HAND.MIDDLE_TIP],
  // Ring
  [HAND.WRIST, HAND.RING_MCP],
  [HAND.RING_MCP, HAND.RING_PIP],
  [HAND.RING_PIP, HAND.RING_DIP],
  [HAND.RING_DIP, HAND.RING_TIP],
  // Pinky
  [HAND.WRIST, HAND.PINKY_MCP],
  [HAND.PINKY_MCP, HAND.PINKY_PIP],
  [HAND.PINKY_PIP, HAND.PINKY_DIP],
  [HAND.PINKY_DIP, HAND.PINKY_TIP],
  // Palm arch
  [HAND.INDEX_MCP, HAND.MIDDLE_MCP],
  [HAND.MIDDLE_MCP, HAND.RING_MCP],
  [HAND.RING_MCP, HAND.PINKY_MCP],
];

export function lerp(prev, next, alpha) {
  return prev + (next - prev) * alpha;
}

export function smoothLandmarks(prevLandmarks, nextLandmarks, alpha = 0.48) {
  if (!prevLandmarks || prevLandmarks.length !== nextLandmarks.length) {
    return nextLandmarks.map((l) => ({ ...l }));
  }
  return nextLandmarks.map((l, i) => ({
    x: lerp(prevLandmarks[i].x, l.x, alpha),
    y: lerp(prevLandmarks[i].y, l.y, alpha),
    z: lerp(prevLandmarks[i].z ?? 0, l.z ?? 0, alpha),
    visibility: l.visibility ?? 1,
  }));
}

export function getPalmCenter(landmarks) {
  const indices = [
    HAND.WRIST,
    HAND.INDEX_MCP,
    HAND.MIDDLE_MCP,
    HAND.RING_MCP,
    HAND.PINKY_MCP,
  ];
  let x = 0;
  let y = 0;
  for (const idx of indices) {
    x += landmarks[idx].x;
    y += landmarks[idx].y;
  }
  return { x: x / indices.length, y: y / indices.length };
}

function dist2D(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

/**
 * Counts how many fingers are extended (distance from wrist to tip vs PIP joint).
 * Rotation-invariant — works even when hand is tilted left or right!
 */
export function countExtendedFingers(landmarks) {
  const wrist = landmarks[HAND.WRIST];
  const fingers = {
    index: false,
    middle: false,
    ring: false,
    pinky: false,
    thumb: false,
  };

  const pairs = [
    ['index', HAND.INDEX_TIP, HAND.INDEX_PIP],
    ['middle', HAND.MIDDLE_TIP, HAND.MIDDLE_PIP],
    ['ring', HAND.RING_TIP, HAND.RING_PIP],
    ['pinky', HAND.PINKY_TIP, HAND.PINKY_PIP],
  ];

  let count = 0;
  for (const [name, tipIdx, pipIdx] of pairs) {
    const tipDist = dist2D(landmarks[tipIdx], wrist);
    const pipDist = dist2D(landmarks[pipIdx], wrist);
    if (tipDist > pipDist * 1.12) {
      fingers[name] = true;
      count += 1;
    }
  }

  // Thumb check relative to pinky MCP
  const thumbTipDist = dist2D(landmarks[HAND.THUMB_TIP], landmarks[HAND.PINKY_MCP]);
  const thumbIpDist = dist2D(landmarks[HAND.THUMB_IP], landmarks[HAND.PINKY_MCP]);
  if (thumbTipDist > thumbIpDist * 1.1) {
    fingers.thumb = true;
    count += 1;
  }

  return { count, nonThumbCount: count - (fingers.thumb ? 1 : 0), fingers };
}
