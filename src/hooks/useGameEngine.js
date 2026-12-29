import { useCallback, useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore';
import {
  DEFAULT_LANE,
  GESTURES,
  LANES,
  PLAYER_CONFIG,
  POWERUP_TYPES,
  SPEED_CONFIG,
} from '../utils/constants';
import { soundManager } from '../utils/audio';

/**
 * Central gameplay action controller.
 * Keeps high-frequency player physics state inside mutable refs (zero React re-renders)
 * and only accepts physical body gestures from the MediaPipe Pose Landmarker.
 *
 * NO keyboard or mouse gameplay controls are registered here.
 */
export function useGameEngine() {
  const playerRef = useRef({
    lane: DEFAULT_LANE,
    x: LANES[DEFAULT_LANE],
    y: 0,
    vx: 0,
    vy: 0,
    isSliding: false,
    slideTimer: 0,
    invulnTimer: 0,
  });

  const speedRef = useRef(SPEED_CONFIG.base);
  const shakeRef = useRef(0);
  const runId = useGameStore((s) => s.runId);

  // Reset physics state whenever a new run starts
  useEffect(() => {
    playerRef.current = {
      lane: DEFAULT_LANE,
      x: LANES[DEFAULT_LANE],
      y: 0,
      vx: 0,
      vy: 0,
      isSliding: false,
      slideTimer: 0,
      invulnTimer: 0,
    };
    speedRef.current = SPEED_CONFIG.base;
    shakeRef.current = 0;
  }, [runId]);

  const handleGesture = useCallback((gesture, targetLane = null) => {
    const store = useGameStore.getState();
    if (store.screen !== 'playing') return;

    const p = playerRef.current;

    // Direct 3-zone hand lane tracking (Left | Center | Right)
    if (targetLane !== null && targetLane !== p.lane && targetLane >= 0 && targetLane <= 2) {
      p.lane = targetLane;
      store.setLane(targetLane);
      soundManager.play('lane');
    }

    if (gesture === GESTURES.LEAN_LEFT) {
      if (p.lane > 0) {
        p.lane -= 1;
        store.setLane(p.lane);
        soundManager.play('lane');
      }
    } else if (gesture === GESTURES.LEAN_RIGHT) {
      if (p.lane < 2) {
        p.lane += 1;
        store.setLane(p.lane);
        soundManager.play('lane');
      }
    } else if (gesture === GESTURES.JUMP) {
      // Allow jumping from ground or cancelling a slide into a jump
      if (p.y <= 0.05) {
        const hasSuperJump = Boolean(store.activePowerUps.superJump);
        p.vy = hasSuperJump
          ? PLAYER_CONFIG.superJumpVelocity
          : PLAYER_CONFIG.jumpVelocity;
        p.isSliding = false;
        p.slideTimer = 0;
        store.setPlayerAction('jump');
        soundManager.play('jump');
      }
    } else if (gesture === GESTURES.SLIDE) {
      if (!p.isSliding) {
        p.isSliding = true;
        p.slideTimer = PLAYER_CONFIG.slideDuration;
        // Fast-drop if player closes fist mid-air
        if (p.y > 0.05) {
          p.vy = Math.min(p.vy, -20);
        }
        store.setPlayerAction('slide');
        soundManager.play('slide');
      }
    }
  }, []);

  const activatePowerUpRef = useCallback((type) => {
    const meta = POWERUP_TYPES[type];
    if (!meta) return;
    useGameStore.getState().activatePowerUp(type, meta.duration);
  }, []);

  return {
    playerRef,
    speedRef,
    shakeRef,
    handleGesture,
    activatePowerUpRef,
  };
}
