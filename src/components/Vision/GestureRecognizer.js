import { GESTURES } from '../../utils/constants';
import {
  countExtendedFingers,
  getPalmCenter,
  lerp,
  smoothLandmarks,
} from '../../utils/gestureUtils';

/**
 * Hand-Signal Gesture Recognizer driven by MediaPipe HandLandmarker (21 landmarks).
 * Designed to work effortlessly seated in front of an ordinary laptop webcam:
 *
 *  - Hand on LEFT zone   → Left Lane (lane 0)
 *  - Hand in CENTER zone → Center Lane (lane 1)
 *  - Hand on RIGHT zone  → Right Lane (lane 2)
 *  - Open Palm (4–5 fingers extended) → JUMP
 *  - Closed Fist (0 fingers extended) → SLIDE
 *  - Relaxed (1–3 fingers)            → Running / neutral
 */
export class GestureRecognizer {
  constructor() {
    this.smoothedLandmarks = null;
    this.palmX = 0.5;
    this.activeGesture = GESTURES.IDLE;
    this.lastLane = 1;
    this.lastTriggerTimes = {
      [GESTURES.JUMP]: 0,
      [GESTURES.SLIDE]: 0,
    };
    this.needsActionReset = {
      [GESTURES.JUMP]: false,
      [GESTURES.SLIDE]: false,
    };
  }

  reset() {
    this.smoothedLandmarks = null;
    this.palmX = 0.5;
    this.activeGesture = GESTURES.IDLE;
    this.lastLane = 1;
    this.needsActionReset = {
      [GESTURES.JUMP]: false,
      [GESTURES.SLIDE]: false,
    };
  }

  calibrateNeutral() {
    this.palmX = 0.5;
    this.lastLane = 1;
  }

  process(detection, settings, nowMs = performance.now()) {
    const rawLandmarks = detection?.landmarks;
    const rawScore = detection?.score ?? 0;

    if (!rawLandmarks || rawLandmarks.length < 21) {
      return {
        landmarks: null,
        gesture: GESTURES.IDLE,
        triggered: null,
        targetLane: null,
        confidence: 0,
        bodyDetected: false,
        fullBodyVisible: false,
        debug: {
          palmX: 0.5,
          fingerCount: 0,
        },
      };
    }

    const alpha = settings.smoothingFactor ?? 0.48;
    const mirror = settings.mirrorWebcam ?? true;
    const zoneMargin = settings.leanThreshold ?? 0.14; // half-width of center lane zone
    const cooldownMs = settings.gestureCooldownMs ?? 360;

    this.smoothedLandmarks = smoothLandmarks(this.smoothedLandmarks, rawLandmarks, alpha);
    const lm = this.smoothedLandmarks;

    const palm = getPalmCenter(lm);
    const visualX = mirror ? 1 - palm.x : palm.x;
    this.palmX = lerp(this.palmX, visualX, 0.55);

    // 1. Direct 3-lane horizontal hand mapping with hysteresis
    let targetLane = this.lastLane;
    const leftEdge = 0.5 - zoneMargin;
    const rightEdge = 0.5 + zoneMargin;
    const hyst = 0.03;

    if (this.palmX < leftEdge - (this.lastLane === 0 ? -hyst : 0)) {
      targetLane = 0;
    } else if (this.palmX > rightEdge + (this.lastLane === 2 ? -hyst : 0)) {
      targetLane = 2;
    } else if (this.palmX >= leftEdge + hyst && this.palmX <= rightEdge - hyst) {
      targetLane = 1;
    }
    this.lastLane = targetLane;

    // 2. Finger pose classification (rotation-invariant!)
    const { count, nonThumbCount } = countExtendedFingers(lm);
    const isOpenPalm = nonThumbCount >= 4;
    const isClosedFist = nonThumbCount === 0;

    // Reset trigger lock once hand returns to neutral pose
    if (!isOpenPalm) this.needsActionReset[GESTURES.JUMP] = false;
    if (!isClosedFist) this.needsActionReset[GESTURES.SLIDE] = false;

    let detected = GESTURES.IDLE;
    let triggered = null;

    if (isOpenPalm) {
      detected = GESTURES.JUMP;
      if (
        !this.needsActionReset[GESTURES.JUMP] &&
        nowMs - this.lastTriggerTimes[GESTURES.JUMP] >= cooldownMs
      ) {
        triggered = GESTURES.JUMP;
        this.lastTriggerTimes[GESTURES.JUMP] = nowMs;
        this.needsActionReset[GESTURES.JUMP] = true;
      }
    } else if (isClosedFist) {
      detected = GESTURES.SLIDE;
      if (
        !this.needsActionReset[GESTURES.SLIDE] &&
        nowMs - this.lastTriggerTimes[GESTURES.SLIDE] >= cooldownMs
      ) {
        triggered = GESTURES.SLIDE;
        this.lastTriggerTimes[GESTURES.SLIDE] = nowMs;
        this.needsActionReset[GESTURES.SLIDE] = true;
      }
    } else if (targetLane === 0) {
      detected = GESTURES.LEAN_LEFT;
    } else if (targetLane === 2) {
      detected = GESTURES.LEAN_RIGHT;
    }

    this.activeGesture = detected;

    return {
      landmarks: lm,
      gesture: detected,
      triggered,
      targetLane,
      confidence: Math.max(0.5, Math.min(1, rawScore)),
      bodyDetected: true,
      fullBodyVisible: true,
      debug: {
        palmX: this.palmX,
        fingerCount: count,
      },
    };
  }
}
